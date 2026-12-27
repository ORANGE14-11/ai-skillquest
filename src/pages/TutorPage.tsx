import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import {
  classMembersSvc,
  classes,
  evaluateAchievements,
  mastery,
  materials,
  mistakes,
  tutorSessions,
} from '@/services/platformService';
import {
  extractTopics,
  generalQuizQuestion,
  generateQuestionsFromMaterial,
  initMessages,
  shortAnswerScore,
  tutorReply,
} from '@/services/contentAI';
import { extractTextFromFile } from '@/lib/fileText';
import { uid } from '@/lib/store';
import type { ChatMessage, GeneratedQuestion, TutorMode } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Bot, User, Send, Sparkles, Upload, FileText, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { useT } from '@/i18n';
import { apiRequest, hasServerSession } from '@/services/apiClient';
import { askCourseRag, askGeneralTutor, getAiStatus, type AiStatus } from '@/services/serverSync';

const MODES: { code: TutorMode; label: string; hint: string }[] = [
  { code: 'NORMAL', label: '💬 Normal Chat', hint: 'Answers from your documents when possible' },
  { code: 'EXPLAIN', label: '📖 Explain', hint: 'Step-by-step breakdowns in plain language' },
  { code: 'HINTS', label: '💡 Hints', hint: 'Nudges only — no direct answers' },
  { code: 'SOCRATIC', label: '🏛️ Socratic', hint: 'Guiding questions instead of answers' },
  { code: 'QUIZ_ME', label: '⚔️ Quiz Me', hint: 'Adaptive quiz on your documents' },
  { code: 'STUDY_PLAN', label: '🗓️ Study Plan', hint: 'Personalized plan from your materials' },
];

interface DocQuiz {
  title: string;
  questions: GeneratedQuestion[];
  idx: number;
  correct: number;
  picked: number | null;
  short: string;
  answered: boolean;
  lastCorrect: boolean;
  lastExplanation: string;
  done: boolean;
}

export default function TutorPage() {
  const { user } = useAuth();
  const t = useT();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<TutorMode>('NORMAL');
  const [classId, setClassId] = useState<string>(params.get('class') ?? 'NONE');
  const [sessionId, setSessionId] = useState<string>(uid());
  const [messages, setMessages] = useState<ChatMessage[]>(() => initMessages('NORMAL'));
  const [input, setInput] = useState('');
  const [quizQ, setQuizQ] = useState<GeneratedQuestion | null>(null);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [docQuiz, setDocQuiz] = useState<DocQuiz | null>(null);
  const [genCount, setGenCount] = useState(10);
  const [thinking, setThinking] = useState(false);
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [serverCourses, setServerCourses] = useState<{ id: string; title: string }[]>([]);
  const [serverCourseId, setServerCourseId] = useState('python-zero');
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const myClasses = useMemo(
    () => (user && user.role !== 'TEACHER' ? classes.list().filter((c) => classMembersSvc.isMember(c.id, user.id)) : []),
    [user]
  );
  // computed on every render on purpose: after an upload the `user` reference
  // doesn't change, so a useMemo here would stay stale and the tutor would
  // never "see" a freshly uploaded document until reload.
  const personalMats = user ? materials.personal(user.id) : [];
  const classMats = useMemo(
    () => (classId === 'NONE' ? [] : materials.byClass(classId)),
    [classId]
  );
  const mats = useMemo(() => [...personalMats, ...classMats], [personalMats, classMats]);

  // weakest topics from the student's own records — powers the "what am I weak at?" answer
  const weaknesses = useMemo(() => {
    if (!user || user.role === 'TEACHER') return [];
    const weak = mastery
      .forStudent(user.id)
      .filter((m) => m.mastery < 60)
      .sort((a, b) => a.mastery - b.mastery)
      .slice(0, 4)
      .map((m) => `${m.topic} (${m.mastery}% mastery in ${classes.list().find((c) => c.id === m.classId)?.name ?? 'your class'})`);
    const missed = mistakes
      .byStudent(user.id)
      .filter((m) => !m.resolved)
      .slice(0, 2)
      .map((m) => `unresolved mistake: ${m.topic}`);
    return [...missed, ...weak].slice(0, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!user || !hasServerSession()) return;
    void getAiStatus().then(setAiStatus).catch(() => setAiStatus(null));
    void apiRequest<{ id: string; title: string }[]>('/courses')
      .then(setServerCourses)
      .catch(() => setServerCourses([]));
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, quizQ, docQuiz]);

  if (!user) return <Navigate to="/login" replace />;

  const persistSession = (msgs: ChatMessage[], modeOverride?: TutorMode) => {
    tutorSessions.upsert({
      id: sessionId, userId: user.id,
      classId: classId === 'NONE' ? null : classId,
      mode: modeOverride ?? mode, messages: msgs, quiz: null,
      createdAt: new Date().toISOString(),
    });
  };

  const switchMode = (m: TutorMode) => {
    setMode(m);
    setQuizQ(null);
    setQuizPicked(null);
    setDocQuiz(null);
    setInput('');
    const fresh = initMessages(m);
    setMessages(fresh);
    const sid = uid();
    setSessionId(sid);
    tutorSessions.upsert({
      id: sid, userId: user.id,
      classId: classId === 'NONE' ? null : classId,
      mode: m, messages: fresh, quiz: null,
      createdAt: new Date().toISOString(),
    });
  };

  const push = (msgs: ChatMessage[]) => {
    setMessages(msgs);
    persistSession(msgs);
  };

  const onUpload = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    try {
      const text = await extractTextFromFile(file);
      if (text.trim().length < 80) {
        setUploadError('Not enough readable text in that file — try a longer document.');
        return;
      }
      const mat = materials.create('__personal__', 'personal', file.name.replace(/\.[^.]+$/, ''), file.name, file.type || 'unknown', text, user.id);
      push([
        ...messages,
        { role: 'USER', text: `📎 Uploaded: ${file.name}`, createdAt: new Date().toISOString() },
        {
          role: 'AI',
          text: `I've read "${mat.title}" (${text.split(/\s+/).length} words). Extracted topics: ${mat.topics.join(', ') || 'none found'}.\n\nI can now answer questions grounded in this document — or hit "Generate quiz" on the document chip below.`,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'Could not read that file.');
    } finally {
      setUploading(false);
    }
  };

  const startDocQuiz = (matId: string) => {
    const mat = mats.find((m) => m.id === matId);
    if (!mat) return;
    const topics = mat.topics.length > 0 ? mat.topics : extractTopics(mat.content, 6);
    const qs = generateQuestionsFromMaterial(mat, genCount, topics);
    if (qs.length === 0) {
      push([...messages, { role: 'AI', text: "I couldn't generate questions from that document — it may be too short.", createdAt: new Date().toISOString() }]);
      return;
    }
    setQuizQ(null);
    setDocQuiz({
      title: mat.title,
      questions: qs,
      idx: 0,
      correct: 0,
      picked: null,
      short: '',
      answered: false,
      lastCorrect: false,
      lastExplanation: '',
      done: false,
    });
  };

  const answerDocQuiz = () => {
    if (!docQuiz) return;
    const q = docQuiz.questions[docQuiz.idx];
    let correct = false;
    if (q.type === 'SHORT_ANSWER') {
      if (docQuiz.short.trim().length < 3) return;
      correct = shortAnswerScore(String(q.correctAnswer), docQuiz.short) >= 60;
    } else {
      if (docQuiz.picked === null) return;
      correct = docQuiz.picked === q.correctAnswer;
    }
    const nextCorrect = docQuiz.correct + (correct ? 1 : 0);
    if (!correct) {
      mastery.record(user.id, '__personal__', q.topic, false);
      mistakes.add({
        studentId: user.id,
        classId: '__personal__',
        topic: q.topic,
        questionId: q.id,
        questionText: q.question,
        studentAnswer:
          q.type === 'SHORT_ANSWER'
            ? docQuiz.short
            : String(q.options?.[docQuiz.picked ?? 0] ?? ''),
        correctAnswer:
          q.type === 'SHORT_ANSWER' ? String(q.correctAnswer) : String(q.options?.[q.correctAnswer as number] ?? ''),
        explanation: q.explanation,
      });
    } else {
      mastery.record(user.id, '__personal__', q.topic, true);
    }
    setDocQuiz({
      ...docQuiz,
      correct: nextCorrect,
      answered: true,
      lastCorrect: correct,
      lastExplanation: q.explanation,
    });
  };

  const nextDocQuiz = () => {
    if (!docQuiz) return;
    if (docQuiz.idx + 1 >= docQuiz.questions.length) {
      setDocQuiz({ ...docQuiz, done: true });
      evaluateAchievements(user.id);
      return;
    }
    setDocQuiz({
      ...docQuiz,
      idx: docQuiz.idx + 1,
      picked: null,
      short: '',
      answered: false,
    });
  };

  const sendText = async (text: string) => {
    if (thinking) return;
    const userMsg: ChatMessage = { role: 'USER', text, createdAt: new Date().toISOString() };
    const base = [...messages, userMsg];
    const reply = tutorReply(mode, text, { materials: mats, userName: user.name, weaknesses }, messages);
    push(base);
    setThinking(true);
    let answer = `Offline local study assistant (rule-based, not an AI model):\n\n${reply.text}`;

    if (hasServerSession()) {
      const prompted = `Teaching mode: ${mode}. ${text}`;
      try {
        const rag = await askCourseRag(prompted, serverCourseId);
        if (rag.answer) {
          answer = `Live AI · grounded course answer\n\n${rag.answer}`;
        } else if (rag.mode === 'RETRIEVAL_ONLY') {
          const sources = rag.sources.map((source, index) =>
            `[SOURCE ${index + 1}] ${source.documentTitle} — ${source.section || source.sourceFile} (chunk ${source.chunkIndex}, similarity ${source.score})`
          ).join('\n');
          answer = `Genuine RAG retrieval · no live model configured\n\n${rag.notice}\n\n${sources}`;
        } else {
          try {
            const general = await askGeneralTutor(prompted);
            answer = `Live AI · general tutor answer\n\n${general.answer}`;
          } catch (error) {
            answer = `${error instanceof Error ? error.message : 'Live AI is unavailable.'}\n\nLocal rule-based study guidance (not generated by AI):\n${reply.text}`;
          }
        }
      } catch (error) {
        answer = `${error instanceof Error ? error.message : 'The server tutor request failed.'}\n\nLocal rule-based study guidance (not generated by AI):\n${reply.text}`;
      }
    }

    push([...base, { role: 'AI', text: answer, createdAt: new Date().toISOString() }]);
    setThinking(false);
    evaluateAchievements(user.id);
  };

  const send = () => {
    if (thinking) return;
    if (docQuiz && !docQuiz.done) return;
    const userMsg: ChatMessage = { role: 'USER', text: input, createdAt: new Date().toISOString() };

    if (mode === 'QUIZ_ME') {
      if (quizQ) {
        const q = quizQ;
        let correct = false;
        let aiText: string;
        if (q.type === 'SHORT_ANSWER') {
          if (input.trim().length < 2) return;
          correct = shortAnswerScore(String(q.correctAnswer), input) >= 60;
          aiText = correct
            ? `Solid answer — you covered the key ideas. ${q.explanation}`
            : `Not quite. Expected: ${q.correctAnswer}. ${q.explanation}`;
        } else {
          // grade from quizPicked state — NEVER from the input text, which is
          // a single digit for option 0 and used to fail the length guard
          if (quizPicked === null) {
            push([
              ...messages,
              { role: 'AI', text: 'Pick one of the options above first 👆 — click a choice, then press Send.', createdAt: new Date().toISOString() },
            ]);
            return;
          }
          correct = quizPicked === q.correctAnswer;
          aiText = correct
            ? `Correct! ${q.explanation}\n\nSay "next" for another one — it may be harder.`
            : `Incorrect — the answer is "${q.options?.[q.correctAnswer as number]}". ${q.explanation}\n\nSay "next" to continue.`;
        }
        setQuizQ(null);
        setQuizPicked(null);
        push([...messages, userMsg, { role: 'AI', text: aiText, createdAt: new Date().toISOString() }]);
        setInput('');
        evaluateAchievements(user.id);
        return;
      }
      if (input.trim().length < 2) return;
      const mat = mats[0];
      if (!mat || mat.content.trim().length < 80) {
        // no document loaded — fall back to the built-in general competency bank
        const gq = generalQuizQuestion(messages.filter((m) => m.role === 'AI').map((m) => m.text));
        setQuizQ(gq);
        setQuizPicked(null);
        push([
          ...messages,
          userMsg,
          { role: 'AI', text: `No document loaded, so here's one from the general AI-competency bank — ${gq.topic}:\n\n${gq.type === 'SHORT_ANSWER' ? 'Short answer' : gq.type === 'TRUE_FALSE' ? 'True or False' : 'Multiple choice'} — ${gq.question}`, createdAt: new Date().toISOString() },
        ]);
        setInput('');
        return;
      }
      const topics = mat.topics.length > 0 ? mat.topics : extractTopics(mat.content, 3);
      const gen = generateQuestionsFromMaterial(mat, 1, topics);
      if (gen.length === 0) {
        push([...messages, userMsg, { role: 'AI', text: 'Could not build a question from that material — try uploading a richer document.', createdAt: new Date().toISOString() }]);
        setInput('');
        return;
      }
      setQuizQ(gen[0]);
      setQuizPicked(null);
      const q = gen[0];
      push([
        ...messages,
        userMsg,
        { role: 'AI', text: `${q.type === 'SHORT_ANSWER' ? 'Short answer' : q.type === 'TRUE_FALSE' ? 'True or False' : 'Multiple choice'} — ${q.topic}:\n\n${q.question}`, createdAt: new Date().toISOString() },
      ]);
      setInput('');
      return;
    }

    if (input.trim().length < 2) return;
    void sendText(input);
    setInput('');
  };

  const currentMode = MODES.find((m) => m.code === mode)!;
  const dq = docQuiz && !docQuiz.done ? docQuiz.questions[docQuiz.idx] : null;

  const QUICK_CHIPS: { label: string; text: string }[] = [
    { label: '📄 Summarize my documents', text: 'Summarize this document' },
    { label: '🧩 List topics', text: 'What topics are in my documents?' },
    { label: '🎯 What am I weak at?', text: 'What am I weak at?' },
    { label: '🗓️ Make a study plan', text: 'Make me a study plan' },
  ];

  return (
    <div className="mx-auto flex max-w-6xl gap-8 px-4 py-10">
      <div className="min-w-0 flex-1">
      <div className="mb-6 text-center">
        <Bot className="mx-auto h-8 w-8 text-primary" />
        <h1 className="font-display mt-2 text-2xl font-bold tracking-widest neon-text">{t('AI TUTOR')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("Upload a document and I'll answer from it — or generate a quiz from it on the spot.")}
        </p>
      </div>

      {/* documents in context */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept=".txt,.md,.pdf,.docx,.pptx"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onUpload(f);
            e.target.value = '';
          }}
        />
        <Button variant="outline" size="sm" className="glass-border bg-transparent" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
          {uploading ? t('Reading document…') : t('Upload PDF / DOCX / PPTX / TXT')}
        </Button>
        {personalMats.map((m) => (
          <span key={m.id} className="inline-flex items-center gap-1.5 rounded-lg glass-border bg-black/25 px-2.5 py-1.5 text-xs">
            <FileText className="h-3.5 w-3.5 text-primary" />
            {m.title}
            <button
              className="ml-1 rounded bg-primary/20 px-1.5 py-0.5 font-medium text-primary hover:bg-primary/30"
              onClick={() => startDocQuiz(m.id)}
            >
              <Sparkles className="mr-0.5 inline h-3 w-3" />Quiz
            </button>
          </span>
        ))}
      </div>
      {uploadError && <p className="mb-3 text-sm text-destructive">{uploadError}</p>}

      <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 p-3" data-testid="rag-status">
        {hasServerSession() ? (
          <div className="flex flex-wrap items-center gap-3">
            <Select value={serverCourseId} onValueChange={setServerCourseId}>
              <SelectTrigger className="w-64 bg-card"><SelectValue placeholder="Course knowledge base" /></SelectTrigger>
              <SelectContent>
                {serverCourses.map((course) => <SelectItem key={course.id} value={course.id}>{course.title}</SelectItem>)}
              </SelectContent>
            </Select>
            <Badge variant={aiStatus?.liveAiConfigured ? 'default' : 'secondary'}>
              {aiStatus ? (aiStatus.liveAiConfigured ? 'Live AI configured' : 'Live AI blocked: no API key') : 'Checking server AI status…'}
            </Badge>
            <p className="text-xs text-muted-foreground">
              Server RAG · {aiStatus?.embeddingProvider ?? 'detecting embeddings'} · personal uploads above remain local.
            </p>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Offline local study assistant · document extraction and quizzes run in this browser; no AI model or server persistence is claimed.</p>
        )}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Select value={classId} onValueChange={setClassId}>
          <SelectTrigger className="w-60"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="NONE">{t('General knowledge')}</SelectItem>
            {myClasses.map((c) => (
              <SelectItem key={c.id} value={c.id}>📚 {c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Badge variant="secondary" className="gap-1">
          <Sparkles className="h-3 w-3" /> {mats.length} {t('document(s) in context')}
        </Badge>
        <Select value={String(genCount)} onValueChange={(v) => setGenCount(Number(v))}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent>
            {[5, 10, 15, 20].map((n) => <SelectItem key={n} value={String(n)}>{n}-q quiz</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.code}
            onClick={() => switchMode(m.code)}
            title={m.hint}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
              mode === m.code
                ? 'border-primary bg-primary/15 neon-text shadow-neon-sm'
                : 'border-border text-muted-foreground hover:border-primary/50'
            }`}
          >
            {t(m.label)}
          </button>
        ))}
      </div>

      {/* quick actions */}
      <div className="mb-4 flex flex-wrap gap-2">
        {QUICK_CHIPS.map((c) => (
          <button
            key={t(c.label)}
            type="button"
            onClick={() => { if (!thinking && !(docQuiz && !docQuiz.done) && mode !== 'QUIZ_ME') void sendText(c.text); }}
            disabled={thinking || (!!docQuiz && !docQuiz.done) || mode === 'QUIZ_ME'}
            className="rounded-full glass-border bg-black/20 px-3 py-1.5 text-xs text-muted-foreground transition-all hover:border-primary/60 hover:text-foreground disabled:opacity-40"
          >
            {t(c.label)}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardDescription>{currentMode.hint}</CardDescription>
        </CardHeader>
        <CardContent>
          {/* document quiz panel */}
          {docQuiz && dq && (
            <div className="mb-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
              <p className="mb-2 text-xs font-medium tracking-wider text-muted-foreground">
                DOCUMENT QUIZ · {docQuiz.title} · Q{docQuiz.idx + 1}/{docQuiz.questions.length}
              </p>
              <p className="text-sm font-medium">{dq.question}</p>
              {dq.type !== 'SHORT_ANSWER' ? (
                <RadioGroup
                  value={docQuiz.picked !== null ? String(docQuiz.picked) : ''}
                  onValueChange={(v) => setDocQuiz({ ...docQuiz, picked: Number(v) })}
                  className="mt-3 space-y-1.5"
                >
                  {dq.options!.map((opt, i) => (
                    <Label key={i} className="flex cursor-pointer items-center gap-2 rounded-lg glass-border bg-black/20 px-3 py-2 text-sm">
                      <RadioGroupItem value={String(i)} disabled={docQuiz.answered} />
                      {opt}
                    </Label>
                  ))}
                </RadioGroup>
              ) : (
                <Textarea
                  rows={3}
                  className="mt-3"
                  placeholder="Type your answer…"
                  value={docQuiz.short}
                  onChange={(e) => setDocQuiz({ ...docQuiz, short: e.target.value })}
                  disabled={docQuiz.answered}
                />
              )}

              {docQuiz.answered && (
                <div className={`mt-3 flex items-start gap-2 rounded-lg border p-3 text-sm ${docQuiz.lastCorrect ? 'border-green-500/40 bg-green-500/10' : 'border-red-500/40 bg-red-500/10'}`}>
                  {docQuiz.lastCorrect ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-400" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />}
                  <p>{docQuiz.lastExplanation}</p>
                </div>
              )}

              <div className="mt-3 flex items-center justify-end gap-2">
                {!docQuiz.answered ? (
                  <>
                    {(dq.type === 'SHORT_ANSWER' ? docQuiz.short.trim().length < 3 : docQuiz.picked === null) && (
                      <span className="mr-auto text-xs text-muted-foreground">
                        {dq.type === 'SHORT_ANSWER' ? t('Type an answer first 👆') : t('Pick an option above first 👆')}
                      </span>
                    )}
                    <Button
                      size="sm"
                      onClick={answerDocQuiz}
                      disabled={dq.type === 'SHORT_ANSWER' ? docQuiz.short.trim().length < 3 : docQuiz.picked === null}
                    >
                      {t('Submit')}
                    </Button>
                  </>
                ) : (
                  <Button size="sm" onClick={nextDocQuiz}>
                    {docQuiz.idx + 1 >= docQuiz.questions.length ? t('Finish') : t('Next →')}
                  </Button>
                )}
              </div>
            </div>
          )}

          {docQuiz?.done && (
            <div className="mb-4 rounded-xl border border-green-500/40 bg-green-500/10 p-5 text-center">
              <p className="font-display text-3xl font-black neon-text">
                {Math.round((docQuiz.correct / docQuiz.questions.length) * 100)}
                <span className="text-base text-muted-foreground">/100</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {docQuiz.correct} of {docQuiz.questions.length} correct on "{docQuiz.title}"
              </p>
              {docQuiz.correct < docQuiz.questions.length && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Missed questions were saved to your <a href="/mistakes" className="text-primary hover:underline">Mistake Center</a>.
                </p>
              )}
              <Button size="sm" variant="outline" className="mt-3 glass-border bg-transparent" onClick={() => setDocQuiz(null)}>
                {t('Back to chat')}
              </Button>
            </div>
          )}

          <div className="max-h-[46vh] space-y-4 overflow-y-auto pr-1">
            {messages.map((t, i) => (
              <div key={i} className={`flex gap-3 ${t.role === 'USER' ? 'justify-end' : ''}`}>
                {t.role === 'AI' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                    t.role === 'USER'
                      ? 'bg-gradient-to-br from-primary to-[hsl(280_90%_58%)] text-white'
                      : 'glass-border bg-black/30'
                  }`}
                >
                  {t.text}
                </div>
                {t.role === 'USER' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}

            {thinking && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
                <div className="glass-border flex items-center gap-1.5 rounded-2xl bg-black/30 px-4 py-3.5">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary/80" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary/80" style={{ animationDelay: '150ms' }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary/80" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            {quizQ && quizQ.type !== 'SHORT_ANSWER' && (
              <div className="ml-11">
                <RadioGroup
                  value={quizPicked !== null ? String(quizPicked) : ''}
                  onValueChange={(v) => setQuizPicked(Number(v))}
                  className="space-y-1.5"
                >
                  {quizQ.options!.map((opt, i) => (
                    <Label key={i} className="flex cursor-pointer items-center gap-2 rounded-lg glass-border bg-black/20 px-3 py-2 text-sm">
                      <RadioGroupItem value={String(i)} />
                      {opt}
                    </Label>
                  ))}
                </RadioGroup>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="mt-4 flex gap-2">
            <Textarea
              rows={2}
              placeholder={
                docQuiz && !docQuiz.done
                  ? 'Answer in the quiz panel above…'
                  : mode === 'QUIZ_ME'
                    ? quizQ
                      ? quizQ.type === 'SHORT_ANSWER'
                        ? 'Type your answer…'
                        : 'Pick an option above, then press Send'
                      : "Give me a topic (or say 'anything')"
                    : t('Ask anything… (Enter to send)')
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              disabled={!!docQuiz && !docQuiz.done}
            />
            <Button onClick={send} className="self-end" disabled={!!docQuiz && !docQuiz.done}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
      </div>

      {/* side artwork — desktop only */}
      <aside className="relative hidden w-72 shrink-0 xl:block">
        <div className="sticky top-24 overflow-hidden rounded-3xl glass shadow-neon">
          <div className="relative">
            <img
              src="./art/tutor-android.png"
              alt="The AI tutor — a neon android analyzing your documents"
              className="h-96 w-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <p className="font-display text-[10px] tracking-[0.3em] text-muted-foreground">{t('TUTOR CORE')}</p>
              <p className="font-display mt-1 flex items-center gap-2 text-sm font-bold neon-text-cyan">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
                </span>
                {t('SYSTEM ONLINE')}
              </p>
            </div>
          </div>
          <div className="space-y-3 p-5 text-xs text-muted-foreground">
            <p className="font-display text-[10px] tracking-widest text-muted-foreground">{t('DOCUMENTS IN CONTEXT')}</p>
            {mats.length === 0 ? (
              <p>{t('Nothing yet — upload a PDF, DOCX, PPTX or TXT and I’ll ground every answer in it.')}</p>
            ) : (
              <ul className="space-y-1.5">
                {mats.slice(0, 5).map((m) => (
                  <li key={m.id} className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate">{m.title}</span>
                  </li>
                ))}
                {mats.length > 5 && <li className="text-muted-foreground/70">+{mats.length - 5} more…</li>}
              </ul>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
