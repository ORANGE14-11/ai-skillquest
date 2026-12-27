import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import type { ContentBlock, Lesson } from '@/data/courses';
import {
  completeLesson,
  enroll,
  getCourse,
  isLessonDone,
  lessonAt,
  nextLessonId,
  prevLessonId,
  progressFor,
} from '@/services/courseService';
import {
  addLessonSeconds,
  recordLessonOpen,
  recordQuizAttempt,
} from '@/services/analyticsService';
import PathIcon from '@/components/PathIcon';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useT } from '@/i18n';
import { syncLessonCompletion, syncQuizResult } from '@/services/serverSync';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  FileText,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  ListChecks,
  PartyPopper,
  Quote,
  Target,
  Timer,
  XCircle,
} from 'lucide-react';

// ── rich content blocks ─────────────────────────────────────────────────────

function CodeBlock({ lang, snippet }: { lang: string; snippet: string }) {
  return (
    <div className="my-5 overflow-hidden rounded-2xl border border-violet-500/20">
      <div className="flex items-center gap-2 bg-[#14101f] px-4 py-2.5">
        <Code2 className="h-3.5 w-3.5 text-violet-300" />
        <span className="text-[11px] font-bold uppercase tracking-wider text-violet-300">{lang}</span>
      </div>
      <pre className="overflow-x-auto bg-[#0d0a16] p-4 text-[13px] leading-relaxed text-violet-100">
        <code>{snippet}</code>
      </pre>
    </div>
  );
}

function Blocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'h':
            return (
              <h2 key={i} className="mt-7 mb-3 font-display text-lg font-extrabold tracking-tight first:mt-0">
                {b.text}
              </h2>
            );
          case 'list':
            return b.ordered ? (
              <ol key={i} className="my-4 space-y-1.5 pl-5">
                {b.items.map((it, j) => (
                  <li key={j} className="list-decimal text-sm leading-relaxed text-foreground/85">
                    {it}
                  </li>
                ))}
              </ol>
            ) : (
              <ul key={i} className="my-4 space-y-1.5 pl-5">
                {b.items.map((it, j) => (
                  <li key={j} className="list-disc text-sm leading-relaxed text-foreground/85">
                    {it}
                  </li>
                ))}
              </ul>
            );
          case 'code':
            return <CodeBlock key={i} lang={b.lang} snippet={b.snippet} />;
          case 'note':
            return (
              <div key={i} className="my-4 flex gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <p className="text-sm leading-relaxed text-foreground/85">{b.text}</p>
              </div>
            );
          case 'table':
            return (
              <div key={i} className="my-5 overflow-x-auto rounded-2xl border border-border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-violet-500/10">
                      {b.head.map((h, j) => (
                        <th key={j} className="px-4 py-2.5 text-left text-xs font-extrabold uppercase tracking-wider text-primary">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, j) => (
                      <tr key={j} className="border-t border-border">
                        {row.map((c, k) => (
                          <td key={k} className="px-4 py-2.5 text-foreground/85">{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          default:
            return (
              <p key={i} className="my-4 text-sm leading-relaxed text-foreground/85">{b.text}</p>
            );
        }
      })}
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-wider text-primary">
        {icon} {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

// ── the full structured lesson body (V4 teaching standard) ─────────────────

function LessonBody({
  lesson,
  answered,
  onAnswer,
}: {
  lesson: Lesson;
  answered: number | null;
  onAnswer: (i: number) => void;
}) {
  const t = useT();
  if (lesson.type === 'quiz' && lesson.quiz) {
    const q = lesson.quiz;
    return (
      <div>
        <pre className="mb-5 overflow-x-auto rounded-2xl bg-[#0d0a16] p-4 font-mono text-[13px] leading-relaxed text-violet-100">
          {q.question}
        </pre>
        <div className="space-y-2.5">
          {q.options.map((opt, i) => {
            const picked = answered === i;
            const showRight = answered !== null && i === q.correct;
            const showWrong = picked && i !== q.correct;
            return (
              <button
                key={i}
                onClick={() => answered === null && onAnswer(i)}
                disabled={answered !== null}
                className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left text-sm transition-all ${
                  showRight
                    ? 'border-emerald-500/50 bg-emerald-500/10'
                    : showWrong
                      ? 'border-rose-500/50 bg-rose-500/10'
                      : picked
                        ? 'border-primary/50 bg-primary/10'
                        : 'border-border bg-card hover:border-primary/40 hover:bg-violet-500/5'
                } ${answered !== null ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                  showRight ? 'bg-emerald-500 text-white' : showWrong ? 'bg-rose-500 text-white' : 'bg-violet-500/15 text-primary'
                }`}>
                  {String.fromCharCode(65 + i)}
                </span>
                {opt}
                {showRight && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-500" />}
                {showWrong && <XCircle className="ml-auto h-4 w-4 text-rose-500" />}
              </button>
            );
          })}
        </div>
        {answered !== null && (
          <div className={`mt-4 rounded-2xl p-4 text-sm leading-relaxed ${
            answered === q.correct ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'
          }`}>
            <span className="font-extrabold">
              {answered === q.correct ? t('Correct! ') : t('Not quite. ')}
            </span>
            {q.explanation}
          </div>
        )}
      </div>
    );
  }

  const isCode = lesson.type === 'code' && lesson.code;
  return (
    <div>
      {/* learning objectives first */}
      {lesson.objectives && lesson.objectives.length > 0 && (
        <div className="mb-6 rounded-2xl border border-primary/25 bg-primary/5 p-4">
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-primary">
            <Target className="h-3.5 w-3.5" /> {t('What you will learn')}
          </p>
          <ul className="mt-2.5 space-y-1.5 pl-5">
            {lesson.objectives.map((o, i) => (
              <li key={i} className="list-disc text-sm leading-relaxed text-foreground/85">{o}</li>
            ))}
          </ul>
        </div>
      )}

      {lesson.content?.map((p, i) => (
        <p key={i} className="my-4 text-sm leading-relaxed text-foreground/85">{p}</p>
      ))}
      {lesson.blocks && <Blocks blocks={lesson.blocks} />}
      {isCode && <CodeBlock lang={lesson.code!.lang} snippet={lesson.code!.snippet} />}

      {lesson.keyTerms && lesson.keyTerms.length > 0 && (
        <Section icon={<BookOpen className="h-4 w-4" />} title={t('Key terminology')}>
          <dl className="grid gap-2.5 sm:grid-cols-2">
            {lesson.keyTerms.map((k, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-4">
                <dt className="font-mono text-[13px] font-extrabold text-primary">{k.term}</dt>
                <dd className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{k.def}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {lesson.examples && lesson.examples.length > 0 && (
        <Section icon={<Lightbulb className="h-4 w-4" />} title={t('Real-world examples')}>
          <ul className="space-y-2.5">
            {lesson.examples.map((e, i) => (
              <li key={i} className="flex gap-3 rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed text-foreground/85">
                <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" /> {e}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {lesson.misconceptions && lesson.misconceptions.length > 0 && (
        <Section icon={<XCircle className="h-4 w-4" />} title={t('Common mistakes to avoid')}>
          <div className="space-y-2.5">
            {lesson.misconceptions.map((m, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed">
                <p className="text-rose-500 line-through decoration-rose-400/60">{m.wrong}</p>
                <p className="mt-1.5 text-emerald-600"><span className="font-extrabold">✓ </span>{m.right}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {lesson.summary && (
        <Section icon={<ListChecks className="h-4 w-4" />} title={t('Summary')}>
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm leading-relaxed text-foreground/90">
            {lesson.summary}
          </div>
        </Section>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {lesson.furtherReading && lesson.furtherReading.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">{t('Go deeper')}</p>
            <ul className="mt-2 space-y-1.5 pl-4">
              {lesson.furtherReading.map((f, i) => (
                <li key={i} className="list-disc text-[13px] leading-relaxed text-foreground/80">{f}</li>
              ))}
            </ul>
          </div>
        )}
        {lesson.homework && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-600">
              <Target className="h-3.5 w-3.5" /> {t('Homework')}
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-foreground/85">{lesson.homework}</p>
          </div>
        )}
      </div>

      {lesson.exerciseId && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-4">
          <FlaskConical className="h-5 w-5 text-primary" />
          <p className="flex-1 text-sm">
            <span className="font-bold">{t('Guided exercise:')}</span>{' '}
            <span className="text-muted-foreground">{t('practice this lesson hands-on in the Lab — real execution, instant feedback.')}</span>
          </p>
          <Button size="sm" className="rounded-full" asChild>
            <Link to={`/lab?exercise=${lesson.exerciseId}`}>{t('Open in Lab')}</Link>
          </Button>
        </div>
      )}
    </div>
  );
}

// ── player shell with resume + time tracking ─────────────────────────────────

const TRACK_INTERVAL_S = 15;

export default function CoursePlayer() {
  const { user } = useAuth();
  const t = useT();
  const { courseId = '', lessonId = '' } = useParams();
  const navigate = useNavigate();
  const [nonce, setNonce] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [lessonSeconds, setLessonSeconds] = useState(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const accRef = useRef(0);

  const course = useMemo(() => getCourse(courseId, user?.id), [courseId, user?.id, nonce]);
  const prog = useMemo(
    () => (user && course ? progressFor(user.id, course) : null),
    [user, course, nonce],
  );

  // auto-enroll when an enrolled user opens the player via resume link
  useEffect(() => {
    if (!user || !course || prog?.enrolled) return;
    const frame = requestAnimationFrame(() => {
      enroll(user.id, course.id);
      setNonce((n) => n + 1);
    });
    return () => cancelAnimationFrame(frame);
  }, [user, course, prog?.enrolled]);

  // reset quiz + analytics per lesson; heartbeat time tracking
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setAnswered(null);
      setLessonSeconds(0);
      accRef.current = 0;
    });
    if (!user) return () => cancelAnimationFrame(frame);
    recordLessonOpen(user.id, courseId, lessonId);
    tickRef.current = setInterval(() => {
      accRef.current += TRACK_INTERVAL_S;
      addLessonSeconds(user.id, courseId, lessonId, TRACK_INTERVAL_S);
      setLessonSeconds(accRef.current);
    }, TRACK_INTERVAL_S * 1000);
    return () => {
      cancelAnimationFrame(frame);
      if (tickRef.current) clearInterval(tickRef.current);
      tickRef.current = null;
    };
  }, [lessonId, user, courseId]);

  const lesson = course ? lessonAt(course, lessonId) : undefined;

  if (!user) return <Navigate to="/login" replace />;
  if (!course || !lesson)
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-sm text-muted-foreground">{t('Lesson not found.')}</p>
        <Button asChild className="mt-4 rounded-full">
          <Link to={`/courses/${courseId}`}>{t('Back to course')}</Link>
        </Button>
      </div>
    );

  const done = isLessonDone(user.id, course.id, lesson.id);
  const nextId = nextLessonId(course, lesson.id);
  const prevId = prevLessonId(course, lesson.id);

  const markComplete = (thenGoNext = true) => {
    const res = completeLesson(user.id, course, lesson.id);
    setNonce((n) => n + 1);
    if (!res.alreadyDone) void syncLessonCompletion(lesson.id);
    if (res.courseCompleted) {
      setCelebrate(true);
    } else if (!res.alreadyDone) {
      toast.success(t('Lesson complete!'), { description: `+20 XP · ${lesson.title}` });
      if (thenGoNext && nextId) navigate(`/learn/${course.id}/${nextId}`);
    } else if (thenGoNext && nextId) {
      navigate(`/learn/${course.id}/${nextId}`);
    }
  };

  const handleAnswer = (i: number) => {
    setAnswered(i);
    const correct = i === lesson.quiz!.correct;
    recordQuizAttempt(user.id, course.id, lesson.id, correct);
    void syncQuizResult(course.id, lesson.id, correct);
    if (correct && !done) {
      const res = completeLesson(user.id, course, lesson.id);
      void syncLessonCompletion(lesson.id);
      setNonce((n) => n + 1);
      if (res.courseCompleted) setCelebrate(true);
      else toast.success(t('Lesson complete!'), { description: `+20 XP · ${lesson.title}` });
    }
  };

  const goLesson = (id: string | null) => {
    if (id) {
      setAnswered(null);
      navigate(`/learn/${course.id}/${id}`);
    }
  };

  if (celebrate) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#5425E8] to-[#9B7BFF] shadow-xl shadow-violet-500/30">
          <PartyPopper className="h-10 w-10 text-white" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-extrabold">{t('Course completed!')}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t('You finished every lesson in')} <span className="font-bold text-foreground">{course.title}</span>. {t('+200 XP earned — your certificate is ready.')}
        </p>
        <div className="mt-6 flex gap-3">
          <Button size="lg" className="rounded-full" asChild>
            <Link to={`/certificate/${course.id}`}>
              <Award className="mr-2 h-4 w-4" /> {t('View certificate')}
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="rounded-full bg-card" asChild>
            <Link to="/paths">{t('Browse more courses')}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
      {/* sidebar */}
      <aside className="soft-card h-fit w-full shrink-0 overflow-hidden lg:sticky lg:top-6 lg:w-80">
        <div className={`tile-${course.tone} flex items-center gap-3 p-4`}>
          <PathIcon name={course.icon} className="h-8 w-8 text-foreground/60" />
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">{course.title}</p>
            {prog && (
              <p className="text-[11px] font-bold text-foreground/60">
                {prog.done}/{prog.total} {t('lessons')} · {prog.pct}%
              </p>
            )}
          </div>
        </div>
        {prog && <Progress value={prog.pct} className="h-1 rounded-none" />}
        <nav className="max-h-[60vh] overflow-y-auto p-2">
          {course.modules.map((m, mi) => (
            <div key={m.id} className="mb-1">
              <p className="px-3 pb-1 pt-3 text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                {t('Module')} {mi + 1} · {m.title}
              </p>
              <ul>
                {m.lessons.map((l) => {
                  const lDone = isLessonDone(user.id, course.id, l.id);
                  const current = l.id === lesson.id;
                  return (
                    <li key={l.id}>
                      <button
                        onClick={() => goLesson(l.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                          current ? 'bg-primary/15 font-bold text-primary' : 'hover:bg-violet-500/10'
                        }`}
                      >
                        {lDone ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        ) : (
                          <Circle className={`h-3.5 w-3.5 shrink-0 ${current ? 'text-primary' : 'text-muted-foreground/40'}`} />
                        )}
                        <span className={`flex-1 truncate ${lDone && !current ? 'text-muted-foreground' : ''}`}>{l.title}</span>
                        {l.type === 'quiz' && <HelpCircle className="h-3 w-3 shrink-0 text-muted-foreground/60" />}
                        {l.type === 'code' && <Code2 className="h-3 w-3 shrink-0 text-muted-foreground/60" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      {/* lesson body */}
      <main className="soft-card min-w-0 flex-1 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
          {lesson.type === 'quiz' ? <HelpCircle className="h-3.5 w-3.5" /> : lesson.type === 'code' ? <Code2 className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
          {t(lesson.type === 'quiz' ? 'Quiz lesson' : lesson.type === 'code' ? 'Code lesson' : 'Reading lesson')}
          <span className="normal-case tracking-normal">· {lesson.minutes} min</span>
          {lessonSeconds > 0 && (
            <span className="flex items-center gap-1 normal-case tracking-normal">
              · <Timer className="h-3 w-3" /> {t('Time here:')} {Math.floor(lessonSeconds / 60)}m{lessonSeconds % 60}s
            </span>
          )}
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight">{lesson.title}</h1>

        <div className="mt-6">
          <LessonBody lesson={lesson} answered={answered} onAnswer={handleAnswer} />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
          <Button variant="ghost" className="rounded-full" disabled={!prevId} onClick={() => goLesson(prevId)}>
            <ChevronLeft className="mr-1 h-4 w-4" /> {t('Previous')}
          </Button>
          <div className="flex gap-2">
            {lesson.type !== 'quiz' && (
              done ? (
                <span className="flex items-center gap-1.5 self-center text-xs font-bold text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> {t('Completed')}
                </span>
              ) : (
                <Button className="rounded-full" onClick={() => markComplete(true)}>
                  <CheckCircle2 className="mr-1.5 h-4 w-4" /> {t('Mark complete')}
                </Button>
              )
            )}
            {nextId && (
              <Button variant="outline" className="rounded-full bg-card" onClick={() => goLesson(nextId)}>
                {t('Next lesson')} <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
