import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { extractTopics, generateQuestionsFromMaterial, tutorReply } from '@/services/contentAI';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n';
import type { Material } from '@/types';
import {
  ArrowRight, BookOpen, Bot, FileText, GraduationCap,
  Languages, Lightbulb, ListChecks, Loader2, MessagesSquare, Palette, Sparkles, Wand2,
} from 'lucide-react';

// ── functional tools ─────────────────────────────────────────────────────────

function QuizGenerator() {
  const t = useT();
  const [text, setText] = useState('');
  const [qs, setQs] = useState<ReturnType<typeof generateQuestionsFromMaterial>>([]);
  const [busy, setBusy] = useState(false);
  const [reveal, setReveal] = useState<string | null>(null);

  const run = () => {
    if (text.trim().length < 120) {
      toast.error(t('Paste at least a paragraph (120+ characters) so the AI has something to work with.'));
      return;
    }
    setBusy(true);
    setReveal(null);
    window.setTimeout(() => {
      const mat: Material = {
        id: 'tool', classId: '__tool__', subjectId: 'tool',
        title: 'Pasted notes', fileName: 'notes.txt', fileType: 'text/plain',
        content: text, topics: extractTopics(text, 4), createdAt: new Date().toISOString(),
      };
      setQs(generateQuestionsFromMaterial(mat, 5, mat.topics));
      setBusy(false);
    }, 900);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={12}
          placeholder={t('Paste your lecture notes, a chapter, or any study material here…')}
          className="w-full resize-none rounded-2xl border border-violet-500/20 bg-card p-4 text-sm outline-none transition-all focus:border-primary/40 focus:ring-4 focus:ring-violet-500/20"
        />
        <Button className="mt-3 w-full rounded-full" onClick={run} disabled={busy}>
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
          {t('Generate quiz')}
        </Button>
      </div>
      <div className="space-y-3">
        {qs.length === 0 && !busy && (
          <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-violet-500/25 bg-violet-500/10/40 p-8 text-center">
            <ListChecks className="h-8 w-8 text-primary" />
            <p className="mt-3 text-sm font-semibold">{t('Your generated questions will appear here')}</p>
            <p className="mt-1 text-xs text-muted-foreground">{t('Multiple choice, true/false and short answer — with explanations.')}</p>
          </div>
        )}
        {qs.map((q) => (
          <div key={q.id} className="soft-card p-4">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-bold text-violet-600">
                {q.type === 'SINGLE_CHOICE' ? t('Multiple choice') : q.type === 'TRUE_FALSE' ? t('True / False') : t('Short answer')}
              </span>
              <span className="text-[10px] font-semibold text-muted-foreground">{q.topic}</span>
            </div>
            <p className="mt-2 text-sm font-semibold">{q.question}</p>
            {q.options && (
              <ul className="mt-2 space-y-1">
                {q.options.map((o, i) => (
                  <li key={i} className={`rounded-lg px-3 py-1.5 text-xs ${reveal === q.id && i === q.correctAnswer ? 'bg-emerald-500/10 font-bold text-emerald-700' : 'bg-muted/60'}`}>
                    {o}
                  </li>
                ))}
              </ul>
            )}
            {reveal === q.id && (
              <p className="mt-2 rounded-lg bg-violet-500/10 p-2.5 text-xs text-violet-700">{q.explanation}</p>
            )}
            <Button size="sm" variant="ghost" className="mt-1.5 h-7 text-xs" onClick={() => setReveal(reveal === q.id ? null : q.id)}>
              {reveal === q.id ? t('Hide answer') : t('Show answer')}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Flashcards() {
  const t = useT();
  const [text, setText] = useState('');
  const [cards, setCards] = useState<{ front: string; back: string }[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const run = () => {
    if (text.trim().length < 120) {
      toast.error(t('Paste at least a paragraph (120+ characters).'));
      return;
    }
    const topics = extractTopics(text, 6);
    const mat: Material = {
      id: 'tool', classId: '__tool__', subjectId: 'tool',
      title: 'notes', fileName: 'notes.txt', fileType: 'text/plain',
      content: text, topics, createdAt: new Date().toISOString(),
    };
    const qs = generateQuestionsFromMaterial(mat, 6, topics);
    setCards(qs.map((q) => ({
      front: q.type === 'SINGLE_CHOICE' ? q.question : `${q.topic} — ${q.question}`,
      back: q.type === 'SHORT_ANSWER' ? String(q.correctAnswer) : (q.explanation || String(q.options?.[q.correctAnswer as number] ?? '')),
    })));
    setIdx(0);
    setFlipped(false);
  };

  const card = cards[idx];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          placeholder={t('Paste material to turn into flashcards…')}
          className="w-full resize-none rounded-2xl border border-violet-500/20 bg-card p-4 text-sm outline-none transition-all focus:border-primary/40 focus:ring-4 focus:ring-violet-500/20"
        />
        <Button className="mt-3 w-full rounded-full" onClick={run}>
          <Sparkles className="mr-2 h-4 w-4" /> {t('Build flashcards')}
        </Button>
      </div>
      <div>
        {cards.length === 0 ? (
          <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-violet-500/25 bg-violet-500/10/40 p-8 text-center">
            <BookOpen className="h-8 w-8 text-primary" />
            <p className="mt-3 text-sm font-semibold">{t('Flip through AI-built flashcards')}</p>
          </div>
        ) : (
          <div>
            <button
              onClick={() => setFlipped(!flipped)}
              className="soft-card flex h-56 w-full flex-col items-center justify-center p-6 text-center transition-all hover:shadow-lg"
            >
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {flipped ? t('Answer') : t('Question')} · {idx + 1}/{cards.length}
              </span>
              <p className="mt-3 text-sm font-semibold leading-relaxed">{flipped ? card!.back : card!.front}</p>
              <span className="mt-4 text-[11px] text-primary">{t('Tap to flip')}</span>
            </button>
            <div className="mt-3 flex justify-between">
              <Button size="sm" variant="outline" className="rounded-full bg-card" disabled={idx === 0} onClick={() => { setIdx(idx - 1); setFlipped(false); }}>
                ← {t('Prev')}
              </Button>
              <Button size="sm" variant="outline" className="rounded-full bg-card" disabled={idx >= cards.length - 1} onClick={() => { setIdx(idx + 1); setFlipped(false); }}>
                {t('Next')} →
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StudyPlan() {
  const t = useT();
  const [goal, setGoal] = useState('');
  const [plan, setPlan] = useState('');

  const run = () => {
    if (goal.trim().length < 6) {
      toast.error(t('Tell the planner your goal first (e.g. "master Python in 2 months").'));
      return;
    }
    const mat: Material = {
      id: 'tool', classId: '__tool__', subjectId: 'tool',
      title: 'goal', fileName: 'goal.txt', fileType: 'text/plain',
      content: `Learning goal: ${goal}. Topics to cover: fundamentals, guided practice, applied projects, review and assessment.`,
      topics: ['goal'], createdAt: new Date().toISOString(),
    };
    const reply = tutorReply('STUDY_PLAN', goal, { materials: [mat], userName: '', weaknesses: [] }, []);
    setPlan(reply.text);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <textarea
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          rows={6}
          placeholder={t('e.g. I want to pass my machine learning exam in 6 weeks…')}
          className="w-full resize-none rounded-2xl border border-violet-500/20 bg-card p-4 text-sm outline-none transition-all focus:border-primary/40 focus:ring-4 focus:ring-violet-500/20"
        />
        <Button className="mt-3 w-full rounded-full" onClick={run}>
          <GraduationCap className="mr-2 h-4 w-4" /> {t('Create study plan')}
        </Button>
      </div>
      <div>
        {plan ? (
          <div className="soft-card max-h-96 overflow-y-auto whitespace-pre-wrap p-5 text-sm leading-relaxed">{plan}</div>
        ) : (
          <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-violet-500/25 bg-violet-500/10/40 p-8 text-center">
            <GraduationCap className="h-8 w-8 text-primary" />
            <p className="mt-3 text-sm font-semibold">{t('A personalized day-by-day plan will appear here')}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── hub page ─────────────────────────────────────────────────────────────────

const COMING_SOON = [
  { icon: Bot, title: 'AI Code Helper' },
  { icon: MessagesSquare, title: 'AI Question Answering' },
  { icon: FileText, title: 'AI Notes Summarizer' },
  { icon: Lightbulb, title: 'AI Code Explainer' },
  { icon: Languages, title: 'AI Translation Assistant' },
  { icon: Palette, title: 'AI Image Generator' },
];

export default function AiTools() {
  const { user } = useAuth();
  const t = useT();
  const [active, setActive] = useState<'quiz' | 'flash' | 'plan'>('quiz');

  if (!user) return <Navigate to="/login" replace />;

  const TABS = [
    { id: 'quiz' as const, icon: ListChecks, title: t('AI Quiz Generator'), desc: t('Turn any text into a quiz instantly') },
    { id: 'flash' as const, icon: BookOpen, title: t('AI Flashcard Generator'), desc: t('Auto-built cards for spaced repetition') },
    { id: 'plan' as const, icon: GraduationCap, title: t('AI Study Planner'), desc: t('A day-by-day plan from your goal') },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-extrabold tracking-tight">{t('AI Tools Hub')}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {t('A productivity toolkit powered by the SkillQuest content engine — everything runs locally, no API key needed.')}
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={`soft-card flex items-center gap-3 p-4 text-left transition-all hover:-translate-y-0.5 ${active === tab.id ? 'ring-2 ring-primary' : ''}`}
          >
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${active === tab.id ? 'bg-primary text-white' : 'tile-purple text-violet-600'}`}>
              <tab.icon className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold">{tab.title}</span>
              <span className="block text-[11px] text-muted-foreground">{tab.desc}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="soft-card mt-6 p-6">
        {active === 'quiz' && <QuizGenerator />}
        {active === 'flash' && <Flashcards />}
        {active === 'plan' && <StudyPlan />}
      </div>

      {/* honest roadmap */}
      <h2 className="font-display mt-10 text-lg font-extrabold tracking-tight">{t('More tools coming soon')}</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        {t('These tools need an external AI API key — they are shown as roadmap, not faked.')}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {COMING_SOON.map((c) => (
          <div key={c.title} className="soft-card flex flex-col items-center gap-2 p-4 opacity-60">
            <c.icon className="h-5 w-5 text-muted-foreground" />
            <span className="text-center text-[11px] font-semibold">{c.title}</span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[9px] font-bold uppercase text-muted-foreground">{t('Soon')}</span>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between rounded-2xl bg-gradient-to-r from-violet-500/10 to-sky-500/10 p-5">
        <div>
          <p className="text-sm font-bold">{t('Need a tutor that reads your actual documents?')}</p>
          <p className="text-xs text-muted-foreground">{t('Upload PDF, DOCX, PPTX or TXT and chat with the AI Tutor.')}</p>
        </div>
        <Button className="rounded-full" asChild>
          <Link to="/tutor">{t('Open AI Tutor')} <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
        </Button>
      </div>
    </div>
  );
}
