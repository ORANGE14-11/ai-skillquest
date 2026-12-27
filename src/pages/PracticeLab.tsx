import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { awardXp } from '@/services/gamificationService';
import { syncExerciseAttempt } from '@/services/serverSync';
import { listKey, saveKey, uid } from '@/lib/store';
import { LAB_EXERCISES, difficultyOrder, exerciseById } from '@/data/labExercises';
import type { LabExercise } from '@/data/labExercises';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n';
import {
  Award, Bug, CheckCircle2, ChevronRight, Circle, FlaskConical, Lightbulb,
  ListChecks, Loader2, Play, RotateCcw, Save, Send, Sparkles, Terminal,
  XCircle,
} from 'lucide-react';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection } from '@codemirror/view';
import { EditorState, Prec } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { StreamLanguage, bracketMatching, syntaxHighlighting, HighlightStyle } from '@codemirror/language';
import { python } from '@codemirror/legacy-modes/mode/python';
import { autocompletion, startCompletion, closeBrackets, type CompletionContext } from '@codemirror/autocomplete';
import { tags } from '@lezer/highlight';

// ── Pyodide plumbing ────────────────────────────────────────────────────────

const PYODIDE_VERSION = 'v0.26.2';
const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/${PYODIDE_VERSION}/full/`;

type PyodideAPI = {
  runPythonAsync: (code: string) => Promise<unknown>;
  runPython: (code: string) => unknown;
  setStdout: (opts: { batched: (s: string) => void }) => void;
  setStderr: (opts: { batched: (s: string) => void }) => void;
  setStdin: (opts: { stdin: () => string | Promise<string> }) => void;
};

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideAPI>;
  }
}

// tracer + test-harness python, injected once into the interpreter
const LAB_RUNTIME_PY = `
import json as __json
import sys as __sys
import io as __io
import contextlib as __contextlib

def __asq_trace(code, max_steps):
    collected = []
    src_lines = code.splitlines()
    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "<string>":
            return None
        if event == "call":
            return tracer
        if event == "line" and len(collected) < max_steps:
            ln = frame.f_lineno
            collected.append({
                "line": ln,
                "code": (src_lines[ln-1].strip() if 0 < ln <= len(src_lines) else ""),
                "vars": {k: repr(v) for k, v in frame.f_locals.items()},
            })
        return tracer
    buf = __io.StringIO()
    err = None
    __sys.settrace(tracer)
    try:
        with __contextlib.redirect_stdout(buf):
            exec(compile(code, "<string>", "exec"), {"__name__": "__main__"})
    except Exception as e:
        err = f"{type(e).__name__}: {e}"
    finally:
        __sys.settrace(None)
    return __json.dumps({"steps": collected, "output": buf.getvalue(), "error": err})
`;

export interface TraceStep { line: number; code: string; vars: Record<string, string> }
export interface TraceResult { steps: TraceStep[]; output: string; error: string | null }

export interface TestResult { desc: string; pass: boolean; error?: string; hidden?: boolean }

export interface LabSave { id: string; userId: string; exerciseId: string; code: string; at: string }

// ── CodeMirror setup ─────────────────────────────────────────────────────────

const pyHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#c792ea' },
  { tag: tags.string, color: '#c3e88d' },
  { tag: tags.number, color: '#f78c6c' },
  { tag: tags.comment, color: '#676e95', fontStyle: 'italic' },
  { tag: tags.function(tags.variableName), color: '#82aaff' },
  { tag: tags.bool, color: '#ff9cac' },
  { tag: tags.null, color: '#ff9cac' },
  { tag: tags.operator, color: '#89ddff' },
]);

const PY_WORDS = (
  'and as assert break class continue def del elif else except finally for from global if import in is lambda ' +
  'nonlocal not or pass raise return try while with yield True False None print len range int str float list dict set tuple ' +
  'input sorted sum min max abs round type isinstance enumerate zip open sum append split join format repr type vars sorted'
).split(' ');

function pyCompletions(context: CompletionContext) {
  const word = context.matchBefore(/[\w.]*/);
  if (!word || (word.from === word.to && !context.explicit)) return null;
  const text = word.text.toLowerCase();
  const options = PY_WORDS.filter((w) => w.startsWith(text) && w !== text)
    .slice(0, 12)
    .map((w) => ({ label: w, type: 'keyword' }));
  return { from: word.from, options, validFor: /[\w.]*$/ };
}

const labTheme = EditorView.theme(
  {
    '&': { backgroundColor: '#0d0a16', color: '#d8ccff', fontSize: '13px', maxHeight: '420px' },
    '.cm-content': { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', padding: '12px 0' },
    '.cm-gutters': { backgroundColor: '#14101f', color: '#5a4d80', border: 'none' },
    '.cm-activeLine': { backgroundColor: 'rgba(139, 92, 246, 0.08)' },
    '.cm-activeLineGutter': { backgroundColor: 'rgba(139, 92, 246, 0.15)', color: '#c4b5fd' },
    '.cm-cursor': { borderLeftColor: '#a78bfa' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
      backgroundColor: 'rgba(139, 92, 246, 0.25) !important',
    },
    '.cm-tooltip-autocomplete': {
      backgroundColor: '#1a1428', color: '#d8ccff', border: '1px solid #3b2f5e',
    },
    '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: '#5425E8', color: '#fff' },
  },
  { dark: true },
);

function createEditor(parent: HTMLElement, value: string, onDoc: (v: string) => void): EditorView {
  return new EditorView({
    parent,
    state: EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        drawSelection(),
        history(),
        bracketMatching(),
        closeBrackets(),
        StreamLanguage.define(python),
        syntaxHighlighting(pyHighlight),
        autocompletion({ override: [pyCompletions], activateOnTyping: true }),
        Prec.highest(
          keymap.of([
            { key: 'Ctrl-Space', run: startCompletion },
            indentWithTab,
            ...defaultKeymap,
            ...historyKeymap,
          ]),
        ),
        labTheme,
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onDoc(u.state.doc.toString());
        }),
        EditorView.lineWrapping,
      ],
    }),
  });
}

// ── built-in teaching engine (no external AI key in this demo build) ─────────

const ERROR_GUIDES: { match: RegExp; title: string; body: string }[] = [
  { match: /SyntaxError/, title: 'SyntaxError', body: 'Python could not parse the code — a grammar rule is broken (missing colon, unbalanced quote/parenthesis, bad indent). Check the line Python points at, and the line ABOVE it: the caret usually marks where Python noticed, not where the mistake is.' },
  { match: /NameError: name '(\w+)'/, title: 'NameError', body: 'A name was used before it was defined. Check spelling and case (Python is case-sensitive), and whether the variable was created in the same scope you are using it — e.g. a variable defined inside a function does not exist outside it.' },
  { match: /TypeError.*'str'.*int|unsupported operand.*str|can only concatenate str/, title: 'TypeError (str + number)', body: 'You combined text with a number — the classic input() trap. input() always returns a string: use int(input(...)) / float(input(...)) before arithmetic, or f-strings for output.' },
  { match: /TypeError/, title: 'TypeError', body: 'An operation was applied to a value of the wrong type (wrong number of arguments, calling a non-function, mixing types). Read the message — it names the operation and the types involved.' },
  { match: /ValueError: invalid literal for int/, title: 'ValueError (bad int)', body: 'int() received text that is not a whole number (maybe "3.5", "abc", or empty). Convert with float() if decimals are allowed, and wrap user input in try/except ValueError.' },
  { match: /ValueError/, title: 'ValueError', body: 'A function received a value of the right type but wrong content (bad literal, out-of-range). The message names the value at fault.' },
  { match: /ZeroDivisionError/, title: 'ZeroDivisionError', body: 'Division (or modulo) by zero. Guard before dividing: if divisor == 0, handle it — return None, a default, or raise a clearer error.' },
  { match: /IndexError/, title: 'IndexError', body: 'A sequence index is out of range — e.g. an empty list, or i reaching len(list). Check loop bounds (range(len(...)) off-by-one) and guard empty collections with `if items:`.' },
  { match: /KeyError/, title: 'KeyError', body: 'A dictionary key does not exist. Use d.get(key, default) for optional keys, or check `key in d` first. Only use d[key] when absence is a bug.' },
  { match: /AttributeError/, title: 'AttributeError', body: 'The object does not have that attribute/method — usually a typo, or calling a method on the wrong type (e.g. .append on a string, .sort on a tuple). Check the type of the value before the dot.' },
  { match: /IndentationError/, title: 'IndentationError', body: 'Blocks are indented inconsistently — mixed tabs/spaces or misaligned levels. Use 4 spaces per level; configure your editor to insert spaces for Tab.' },
  { match: /UnboundLocalError/, title: 'UnboundLocalError', body: 'A variable is read before assignment inside a function — usually a global being assigned in the function body (assignment makes it local). Pass it as a parameter / return the new value, or declare global deliberately.' },
  { match: /RecursionError/, title: 'RecursionError', body: 'Maximum recursion depth exceeded — the base case is missing or the problem is not shrinking. Every recursive function needs a base case reached in finitely many steps.' },
  { match: /AssertionError/, title: 'AssertionError', body: 'An assert condition was False — an assumption your code relies on was violated. Read the message; it usually names the assumption and the value that broke it.' },
];

function guideForError(message: string): { title: string; body: string } | null {
  for (const g of ERROR_GUIDES) {
    if (g.match.test(message)) return { title: g.title, body: g.body };
  }
  return null;
}

// ── small UI atoms ─────────────────────────────────────────────────────────

const DIFF_STYLE: Record<string, string> = {
  beginner: 'bg-emerald-500/15 text-emerald-600',
  easy: 'bg-sky-500/15 text-sky-600',
  intermediate: 'bg-amber-500/15 text-amber-600',
  advanced: 'bg-rose-500/15 text-rose-600',
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">{children}</p>
  );
}

// ── main page ────────────────────────────────────────────────────────────────

type RightTab = 'console' | 'trace' | 'tutor';

export default function PracticeLab() {
  const { user } = useAuth();
  const t = useT();
  const [params] = useSearchParams();
  const [pyodide, setPyodide] = useState<PyodideAPI | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const initialId = exerciseById(params.get('exercise') ?? '')?.id ?? LAB_EXERCISES[0].id;
  const [activeId, setActiveId] = useState(initialId);
  const [code, setCode] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [output, setOutput] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [awaitingInput, setAwaitingInput] = useState(false);
  const [execMs, setExecMs] = useState<number | null>(null);
  const [testResults, setTestResults] = useState<TestResult[] | null>(null);
  const [trace, setTrace] = useState<TraceResult | null>(null);
  const [traceBusy, setTraceBusy] = useState(false);
  const [tab, setTab] = useState<RightTab>('console');
  const [hintsShown, setHintsShown] = useState(0);
  const [solutionShown, setSolutionShown] = useState(false);
  const [passed, setPassed] = useState<Record<string, boolean>>({});

  const editorHostRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<EditorView | null>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const stdinBufRef = useRef<string[]>([]);
  const stdinWaiterRef = useRef<((line: string) => void) | null>(null);
  const activeRef = useRef<LabExercise | null>(null);
  const userRef = useRef(user);
  userRef.current = user;
  const passedRef = useRef(passed);
  passedRef.current = passed;
  const [stdinDraft, setStdinDraft] = useState('');

  const active = exerciseById(activeId)!;

  // load Pyodide once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!window.loadPyodide) {
          await new Promise<void>((resolve, reject) => {
            const el = document.createElement('script');
            el.src = `${PYODIDE_CDN}pyodide.js`;
            el.onload = () => resolve();
            el.onerror = () => reject(new Error('CDN load failed'));
            document.head.appendChild(el);
          });
        }
        const py = await window.loadPyodide!({ indexURL: PYODIDE_CDN });
        py.runPython(LAB_RUNTIME_PY);
        if (!cancelled) {
          setPyodide(py);
          setStatus('ready');
        }
      } catch {
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // restore saved code or starter when switching exercises
  useEffect(() => {
    setOutput([]);
    setTestResults(null);
    setTrace(null);
    setExecMs(null);
    setHintsShown(0);
    setSolutionShown(false);
    stdinBufRef.current = [];
    const saved = user
      ? listKey<LabSave>('labSaves').find(
          (s) => s.userId === user.id && s.exerciseId === activeId,
        )
      : undefined;
    const next = saved?.code ?? active.starter;
    setCode(next);
    setResetSignal((n) => n + 1);
  }, [activeId, user]);

  // create / reset the editor
  useEffect(() => {
    if (!editorHostRef.current) return;
    editorRef.current?.destroy();
    editorRef.current = createEditor(editorHostRef.current, code, setCode);
    return () => {
      editorRef.current?.destroy();
      editorRef.current = null;
    };
  }, [resetSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    outRef.current?.scrollTo({ top: outRef.current.scrollHeight });
  }, [output, awaitingInput]);

  // ── running ──────────────────────────────────────────────────────────────

  const run = async () => {
    if (!pyodide || running) return;
    const ex = activeRef.current ?? active;
    setRunning(true);
    setAwaitingInput(false);
    stdinWaiterRef.current = null;
    stdinBufRef.current = [];
    setOutput([]);
    setTestResults(null);
    setTrace(null);
    setTab('console');
    const lines: string[] = [];
    pyodide.setStdout({ batched: (s) => lines.push(s) });
    pyodide.setStderr({ batched: (s) => lines.push(s) });
    pyodide.setStdin({
      stdin: () => {
        const buf = stdinBufRef.current;
        if (buf.length > 0) {
          const line = buf.shift()!;
          lines.push('» ' + line);
          return line;
        }
        return new Promise<string>((resolve) => {
          stdinWaiterRef.current = resolve;
          setAwaitingInput(true);
        }).then((line) => {
          setAwaitingInput(false);
          lines.push('» ' + line);
          return line;
        });
      },
    });
    const start = performance.now();
    try {
      await pyodide.runPythonAsync(code);
      setExecMs(performance.now() - start);
      let results: TestResult[] = [];

      if (ex.kind === 'output' && ex.expectedLines) {
        const got = lines.map((l) => l.trim());
        results = ex.expectedLines.map((want, i) => ({
          desc: t('Line') + ` ${i + 1}: ${want}`,
          pass: got[i] === want,
        }));
        const extra = got.length > ex.expectedLines.length;
        if (extra) results.push({ desc: t('Unexpected extra output'), pass: false });
      } else if (ex.kind === 'function' && (ex.publicTests.length || ex.privateTests.length)) {
        results = [];
        for (const tst of ex.publicTests) {
          const marker = `__ASQ_${uid().replace(/-/g, '')}__`;
          let ok = false;
          let err: string | undefined;
          try {
            const out: string[] = [];
            pyodide.setStdout({ batched: (s) => out.push(s) });
            await pyodide.runPythonAsync(`print("${marker}" + str(bool(${tst.check})))`);
            ok = out.some((l) => l.includes(marker + 'True'));
          } catch (e) {
            err = String(e).split('\n').slice(-3).join(' ');
          }
          results.push({ desc: tst.desc, pass: ok, error: err });
          pyodide.setStdout({ batched: (s) => lines.push(s) });
        }
        for (const tst of ex.privateTests) {
          const marker = `__ASQ_${uid().replace(/-/g, '')}__`;
          let ok = false;
          let err: string | undefined;
          try {
            const out: string[] = [];
            pyodide.setStdout({ batched: (s) => out.push(s) });
            await pyodide.runPythonAsync(`print("${marker}" + str(bool(${tst.check})))`);
            ok = out.some((l) => l.includes(marker + 'True'));
          } catch (e) {
            err = String(e).split('\n').slice(-3).join(' ');
          }
          results.push({ desc: t('Hidden test'), pass: ok, error: err, hidden: true });
          pyodide.setStdout({ batched: (s) => lines.push(s) });
        }
      }

      setTestResults(results);
      const allPass = results.length > 0 && results.every((r) => r.pass);
      if (results.length > 0) {
        void syncExerciseAttempt({
          exerciseId: ex.id,
          code,
          passed: allPass,
          testsPassed: results.filter((result) => result.pass).length,
          totalTests: results.length,
        });
      }
      if (allPass) {
        lines.push('✔ ' + t('All tests passed! Great job.'));
        if (!passedRef.current[ex.id]) {
          awardXp(userRef.current!.id, ex.xp, `lab-${ex.id}`);
          toast.success(t('Exercise passed!'), { description: `+${ex.xp} XP` });
        }
        setPassed((p) => ({ ...p, [ex.id]: true }));
      } else if (results.length > 0) {
        lines.push('✘ ' + t('Some tests failed — review the checklist below the console.'));
      }
      setOutput([...lines]);
    } catch (err) {
      setExecMs(performance.now() - start);
      const msg = err instanceof Error ? err.message : String(err);
      setOutput([...lines, '✘ ' + msg.split('\n').slice(-6).join('\n')]);
    } finally {
      setRunning(false);
      setAwaitingInput(false);
      stdinWaiterRef.current = null;
    }
  };

  const sendStdin = () => {
    const line = stdinDraft;
    if (!line.trim() && stdinDraft === '') return;
    stdinBufRef.current.push(line);
    setStdinDraft('');
    const w = stdinWaiterRef.current;
    if (w) {
      stdinWaiterRef.current = null;
      w(line);
    }
  };

  const runTrace = async () => {
    if (!pyodide || traceBusy) return;
    setTraceBusy(true);
    setTab('trace');
    try {
      const json = await pyodide.runPythonAsync(
        `__asq_trace(${JSON.stringify(code)}, 200)`,
      );
      setTrace(JSON.parse(json as string));
    } catch (e) {
      setTrace({ steps: [], output: '', error: String(e) });
    } finally {
      setTraceBusy(false);
    }
  };

  const resetCode = () => {
    setCode(active.starter);
    setResetSignal((n) => n + 1);
    setOutput([]);
    setTestResults(null);
    setTrace(null);
  };

  const saveCode = () => {
    if (!user) return;
    const all = listKey<LabSave>('labSaves');
    const rest = all.filter((s) => !(s.userId === user.id && s.exerciseId === activeId));
    saveKey<LabSave>('labSaves', [
      ...rest,
      { id: uid(), userId: user.id, exerciseId: activeId, code, at: new Date().toISOString() },
    ]);
    toast.success(t('Code saved — it restores automatically next time.'));
  };

  const pick = (e: LabExercise) => {
    activeRef.current = e;
    setActiveId(e.id);
  };
  activeRef.current = active;

  const lastError = useMemo(() => {
    const errLine = [...output].reverse().find((l) => l.startsWith('✘'));
    return errLine ? errLine.slice(2).trim() : null;
  }, [output]);
  const errorGuide = lastError ? guideForError(lastError) : null;

  const passedCount = LAB_EXERCISES.filter((e) => passed[e.id]).length;

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6">
      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
            <FlaskConical className="h-6 w-6 text-primary" /> {t('Practice Lab')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('A professional Python environment — real execution, tests, tracing and tutoring in your browser.')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="rounded-full">
            {passedCount}/{LAB_EXERCISES.length} {t('passed')}
          </Badge>
          <Badge variant="secondary" className="rounded-full">
            {status === 'loading' && (
              <span className="flex items-center"><Loader2 className="mr-1 h-3 w-3 animate-spin" /> {t('Loading Python engine…')}</span>
            )}
            {status === 'ready' && (
              <span className="flex items-center"><CheckCircle2 className="mr-1 h-3 w-3 text-emerald-500" /> {t('Python ready')}</span>
            )}
            {status === 'error' && (
              <span className="flex items-center"><span className="mr-1 h-2 w-2 rounded-full bg-rose-500" /> {t('Engine offline')}</span>
            )}
          </Badge>
        </div>
      </div>

      {status === 'error' && (
        <div className="soft-card mt-6 p-6 text-sm text-muted-foreground">
          {t('Could not load the Python engine (network blocked?). The lab needs one-time access to jsdelivr.net — check your connection and refresh.')}
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)_380px]">
        {/* ── exercise list ── */}
        <aside className="space-y-4">
          {difficultyOrder.map((d) => {
            const items = LAB_EXERCISES.filter((e) => e.difficulty === d);
            if (!items.length) return null;
            return (
              <div key={d}>
                <p className="mb-1.5 px-1 text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                  {t(d)} · {items.length}
                </p>
                <div className="space-y-1.5">
                  {items.map((e) => (
                    <button
                      key={e.id}
                      onClick={() => pick(e)}
                      className={`flex w-full items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                        activeId === e.id
                          ? 'border-primary/50 bg-primary/10'
                          : 'border-border bg-card hover:border-primary/30 hover:bg-violet-500/5'
                      }`}
                    >
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold ${
                        passed[e.id] ? 'bg-emerald-500 text-white' : 'bg-primary/15 text-primary'
                      }`}>
                        {passed[e.id] ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3 w-3" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-bold">{t(e.title)}</span>
                        <span className={`mt-0.5 inline-block rounded-full px-1.5 py-px text-[9px] font-extrabold uppercase tracking-wide ${DIFF_STYLE[e.difficulty]}`}>
                          {t(e.difficulty)}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </aside>

        {/* ── instructions + editor ── */}
        <div className="min-w-0 space-y-4">
          <div className="soft-card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-extrabold">{t(active.title)}</h2>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${DIFF_STYLE[active.difficulty]}`}>
                {t(active.difficulty)}
              </span>
              {passed[active.id] && (
                <Badge className="rounded-full bg-emerald-500/15 text-emerald-600"><Award className="mr-1 h-3 w-3" /> +{active.xp} XP</Badge>
              )}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">{t(active.problem)}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-violet-500/5 p-3">
                <SectionTitle>{t('Input')}</SectionTitle>
                <p className="mt-1 text-xs leading-relaxed text-foreground/80">{t(active.inputNote)}</p>
              </div>
              <div className="rounded-xl bg-violet-500/5 p-3">
                <SectionTitle>{t('Expected output')}</SectionTitle>
                <p className="mt-1 text-xs leading-relaxed text-foreground/80">{t(active.expectedNote)}</p>
              </div>
            </div>
            {active.examples.length > 0 && (
              <div className="mt-3 overflow-hidden rounded-xl border border-border">
                {active.examples.map((ex, i) => (
                  <div key={i} className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-border bg-card px-3 py-2 font-mono text-[12px] last:border-0">
                    <span className="truncate text-foreground/85">{ex.input}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="truncate text-emerald-600">{ex.output}</span>
                  </div>
                ))}
              </div>
            )}
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              <span className="font-bold text-foreground/70">{t('Why this matters:')} </span>
              {t(active.background)}
            </p>
            {/* hints + solution accordion */}
            <div className="mt-4 space-y-2">
              {hintsShown < active.hints.length && (
                <Button size="sm" variant="outline" className="rounded-full bg-card" onClick={() => setHintsShown((n) => n + 1)}>
                  <Lightbulb className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
                  {hintsShown === 0 ? t('Get a hint') : t('Stronger hint')}
                </Button>
              )}
              {Array.from({ length: hintsShown }).map((_, i) => (
                <div key={i} className="flex gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-[13px] leading-relaxed">
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <span><span className="font-extrabold text-amber-600">{t('Hint')} {i + 1}: </span>{t(active.hints[i])}</span>
                </div>
              ))}
              {!solutionShown && hintsShown >= active.hints.length && (
                <Button size="sm" variant="outline" className="rounded-full bg-card" onClick={() => setSolutionShown(true)}>
                  <Sparkles className="mr-1.5 h-3.5 w-3.5 text-primary" /> {t('Reveal solution explanation')}
                </Button>
              )}
              {solutionShown && (
                <div className="rounded-xl border border-primary/25 bg-primary/5 p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-primary">
                    <Sparkles className="h-3 w-3" /> {t('Solution explanation')}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/85">{t(active.solutionExplanation)}</p>
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-[#0d0a16] p-3 font-mono text-[12px] leading-relaxed text-violet-100">{active.referenceSolution}</pre>
                </div>
              )}
            </div>
          </div>

          {/* editor */}
          <div className="soft-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                <Terminal className="h-3.5 w-3.5" /> {t('Editor')}
                {execMs !== null && <span className="font-mono normal-case">· {t('last run')}: {execMs < 1000 ? `${Math.round(execMs)}ms` : `${(execMs / 1000).toFixed(2)}s`}</span>}
              </p>
              <div className="flex gap-1.5">
                <Button size="sm" variant="ghost" className="h-8 rounded-full px-2.5 text-xs" onClick={saveCode} title={t('Save')}>
                  <Save className="mr-1 h-3.5 w-3.5" /> {t('Save')}
                </Button>
                <Button size="sm" variant="ghost" className="h-8 rounded-full px-2.5 text-xs" onClick={resetCode}>
                  <RotateCcw className="mr-1 h-3 w-3" /> {t('Reset')}
                </Button>
                <Button size="sm" variant="ghost" className="h-8 rounded-full px-2.5 text-xs" onClick={runTrace} disabled={status !== 'ready' || traceBusy}>
                  {traceBusy ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Bug className="mr-1 h-3.5 w-3.5" />}
                  {t('Trace')}
                </Button>
                <Button size="sm" className="h-8 rounded-full px-4" onClick={run} disabled={status !== 'ready' || running}>
                  {running ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Play className="mr-1.5 h-3.5 w-3.5" />}
                  {t('Run')}
                </Button>
              </div>
            </div>
            <div ref={editorHostRef} className="min-h-[320px]" />
          </div>
        </div>

        {/* ── console / trace / tutor ── */}
        <div className="min-w-0">
          <div className="soft-card flex h-full flex-col overflow-hidden">
            <div className="flex border-b">
              {(['console', 'trace', 'tutor'] as RightTab[]).map((tb) => (
                <button
                  key={tb}
                  onClick={() => setTab(tb)}
                  className={`flex items-center gap-1.5 px-4 py-3 text-xs font-extrabold uppercase tracking-wider transition-colors ${
                    tab === tb ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tb === 'console' && <Terminal className="h-3.5 w-3.5" />}
                  {tb === 'trace' && <Bug className="h-3.5 w-3.5" />}
                  {tb === 'tutor' && <Sparkles className="h-3.5 w-3.5" />}
                  {t(tb === 'console' ? 'Console' : tb === 'trace' ? 'Trace' : 'AI Tutor')}
                </button>
              ))}
            </div>

            <div className="min-h-[420px] flex-1">
              {tab === 'console' && (
                <div className="flex h-full flex-col">
                  <div ref={outRef} className="min-h-[340px] flex-1 overflow-y-auto bg-[#0d0a16] p-4 font-mono text-[12.5px] leading-relaxed text-violet-100">
                    {output.length === 0 && !running ? (
                      <span className="text-violet-300/50">{t('Run your code to see the output here.')}</span>
                    ) : (
                      output.map((l, i) => (
                        <div key={i} className={
                          l.startsWith('✔') ? 'font-bold text-emerald-400'
                          : l.startsWith('✘') ? 'text-rose-400'
                          : l.startsWith('»') ? 'text-amber-300'
                          : l.startsWith('Traceback') || l.includes('Error:') ? 'text-rose-300'
                          : 'whitespace-pre-wrap'
                        }>{l}</div>
                      ))
                    )}
                    {running && <div className="mt-1 text-violet-300/60">…</div>}
                  </div>
                  {/* stdin line */}
                  <div className="flex items-center gap-2 border-t border-violet-500/15 bg-[#0d0a16] px-3 py-2">
                    <span className="font-mono text-[12px] text-emerald-400">{'>'}</span>
                    <input
                      value={stdinDraft}
                      onChange={(e) => setStdinDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && sendStdin()}
                      placeholder={awaitingInput ? t('Program is waiting — type a line and press Enter') : t('Input for the next run (input() reads these lines)')}
                      className="w-full bg-transparent font-mono text-[12.5px] text-violet-100 placeholder:text-violet-300/40 focus:outline-none"
                    />
                    <Button size="sm" variant="ghost" className="h-7 rounded-full px-2" onClick={sendStdin}>
                      <Send className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {/* test checklist */}
                  {testResults && (
                    <div className="border-t border-violet-500/15 p-3">
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                        <ListChecks className="h-3.5 w-3.5" /> {t('Test results')}
                      </p>
                      <ul className="max-h-40 space-y-1 overflow-y-auto">
                        {testResults.map((r, i) => (
                          <li key={i} className={`flex items-start gap-2 rounded-lg px-2 py-1 text-xs ${
                            r.pass ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-500'
                          }`}>
                            {r.pass ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
                            <span>
                              {r.hidden
                                ? `${t('Hidden test')} #${testResults.filter((x) => x.hidden).indexOf(r) + 1}`
                                : r.desc}
                              {r.error && <span className="block font-mono text-[10px] opacity-80">{r.error}</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {tab === 'trace' && (
                <div className="max-h-[520px] overflow-y-auto p-3">
                  {!trace ? (
                    <p className="p-3 text-xs text-muted-foreground">
                      {t('Click "Trace" in the editor toolbar to watch your program execute line by line — variables, values, output.')}
                    </p>
                  ) : (
                    <div>
                      {trace.error && (
                        <p className="mb-2 rounded-lg bg-rose-500/10 p-2 font-mono text-[11px] text-rose-500">✘ {trace.error}</p>
                      )}
                      {trace.output && (
                        <div className="mb-3 rounded-lg bg-[#0d0a16] p-2.5 font-mono text-[11px] text-violet-200">
                          <span className="text-[10px] font-extrabold uppercase text-violet-300/60">{t('Program output:')}</span>
                          <pre className="whitespace-pre-wrap">{trace.output}</pre>
                        </div>
                      )}
                      <div className="space-y-1.5">
                        {trace.steps.map((s, i) => (
                          <div key={i} className="rounded-lg border border-border bg-card p-2">
                            <div className="flex items-baseline gap-2">
                              <span className="w-14 shrink-0 text-right font-mono text-[10px] font-extrabold text-muted-foreground">
                                {t('step')} {i + 1}
                              </span>
                              <code className="font-mono text-[11.5px] text-foreground/90">{s.code || `(${t('line')} ${s.line})`}</code>
                            </div>
                            {Object.keys(s.vars).length > 0 && (
                              <div className="mt-1.5 flex flex-wrap gap-1 pl-14">
                                {Object.entries(s.vars).map(([k, v]) => (
                                  <span key={k} className="rounded bg-violet-500/10 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                                    {k} = {v}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                        {trace.steps.length === 0 && !trace.error && (
                          <p className="text-xs text-muted-foreground">{t('No executable lines traced (maybe only definitions?).')}</p>
                        )}
                        {trace.steps.length >= 200 && (
                          <p className="text-[11px] text-amber-600">{t('Stopped at 200 steps — long loops are truncated.')}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tab === 'tutor' && (
                <div className="space-y-3 p-4">
                  <div className="rounded-xl border border-border bg-card p-3 text-xs leading-relaxed text-muted-foreground">
                    <Sparkles className="mb-1.5 h-4 w-4 text-primary" />
                    {t('No external AI service is configured in this demo build — the tutor below is a built-in teaching engine. Connect an LLM API key to enable full AI explanations.')}
                  </div>
                  {lastError && errorGuide && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
                      <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-500">
                        <XCircle className="h-3.5 w-3.5" /> {errorGuide.title}
                      </p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/85">{errorGuide.body}</p>
                    </div>
                  )}
                  <div className="rounded-xl border border-primary/25 bg-primary/5 p-3">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
                      <Lightbulb className="h-3.5 w-3.5" /> {t('How to approach this exercise')}
                    </p>
                    <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-foreground/85">
                      <li>{t('Restate the problem in your own words — one sentence.')}</li>
                      <li>{t('Identify the pattern: accumulation? filtering? classification?')}</li>
                      <li>{t('Solve one example BY HAND on paper before coding.')}</li>
                      <li>{t(active.objective)}</li>
                      <li>{hintsShown === 0 ? t('Stuck? Reveal the first hint — that is what it is for.') : t('Already stuck? One more hint is available in the instructions panel.')}</li>
                    </ol>
                  </div>
                  {lastError && (
                    <div className="rounded-xl border border-border bg-card p-3">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">{t('Latest error')}</p>
                      <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono text-[11px] text-rose-400">{lastError}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
