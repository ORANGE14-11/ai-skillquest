import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { courseLessonsTotal } from '@/data/courses';
import {
  certificateFor,
  enroll,
  firstLessonId,
  getCourse,
  isLessonDone,
  progressFor,
} from '@/services/courseService';
import PathIcon from '@/components/PathIcon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useT } from '@/i18n';
import { quizStatsForCourse, timeForCourse } from '@/services/analyticsService';
import { syncEnrollment } from '@/services/serverSync';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  GraduationCap,
  Play,
  Star,
  Target,
  TrendingDown,
  Users,
} from 'lucide-react';

export default function CourseDetails() {
  const { user } = useAuth();
  const t = useT();
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [nonce, setNonce] = useState(0);
  const [openModule, setOpenModule] = useState<string | null>(null);

  const course = useMemo(() => getCourse(id, user?.id), [id, user?.id, nonce]);
  const prog = useMemo(
    () => (user && course ? progressFor(user.id, course) : null),
    [user, course, nonce],
  );
  const cert = useMemo(
    () => (user ? certificateFor(user.id, id) : undefined),
    [user, id, nonce],
  );
  const analytics = useMemo(
    () => (user && course ? quizStatsForCourse(user.id, course.id) : null),
    [user, course, nonce],
  );
  const timeSpent = useMemo(
    () => (user && course ? timeForCourse(user.id, course.id) : 0),
    [user, course, nonce],
  );

  if (!user) return <Navigate to="/login" replace />;
  if (!course)
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-sm text-muted-foreground">{t('Course not found.')}</p>
        <Button asChild className="mt-4 rounded-full">
          <Link to="/paths">{t('Back to catalog')}</Link>
        </Button>
      </div>
    );

  const totalLessons = courseLessonsTotal(course);
  const totalMinutes = course.modules.reduce(
    (s, m) => s + m.lessons.reduce((n, l) => n + l.minutes, 0),
    0,
  );

  const handleEnroll = async () => {
    enroll(user.id, course.id);
    setNonce((n) => n + 1);
    const synced = await syncEnrollment(course.id);
    const persistence = synced === 'SYNCED' ? 'Saved to MySQL.' : synced === 'OFFLINE' ? 'Saved in offline browser mode.' : 'Saved locally; server sync failed.';
    toast.success(t('Enrolled!'), { description: `${course.title} · ${persistence}` });
  };

  const resume = () => {
    const lessonId = prog?.lastLessonId ?? firstLessonId(course);
    if (lessonId) navigate(`/learn/${course.id}/${lessonId}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* hero */}
      <div className={`tile-${course.tone} relative overflow-hidden rounded-3xl p-8 sm:p-10`}>
        <PathIcon
          name={course.icon}
          className="absolute -right-6 -top-6 h-40 w-40 text-foreground/5"
        />
        <div className="relative max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="rounded-full">{t(course.level)}</Badge>
            <span className="flex items-center gap-1 text-xs font-bold text-foreground/70">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {course.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1 text-xs font-bold text-foreground/70">
              <Users className="h-3.5 w-3.5" /> {course.learners.toLocaleString()} {t('learners')}
            </span>
            {course.custom && <Badge variant="secondary" className="rounded-full">{t('Teacher course')}</Badge>}
          </div>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {course.title}
          </h1>
          <p className="mt-2 text-sm font-medium text-foreground/70">{course.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-foreground/80">{course.description}</p>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-bold text-foreground/70">
            <span className="flex items-center gap-1.5"><BookOpen className="h-4 w-4" /> {course.modules.length} {t('modules')} · {totalLessons} {t('lessons')}</span>
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> ~{Math.round(totalMinutes / 60)}h · {course.weeks} {t('weeks')}</span>
            <span className="flex items-center gap-1.5"><Award className="h-4 w-4" /> {t('Certificate on completion')}</span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {prog?.enrolled ? (
              <>
                <Button size="lg" className="rounded-full" onClick={resume}>
                  <Play className="mr-2 h-4 w-4" />
                  {prog.completed ? t('Review course') : prog.pct > 0 ? t('Continue learning') : t('Start first lesson')}
                </Button>
                {cert && (
                  <Button size="lg" variant="outline" className="rounded-full bg-card/80" asChild>
                    <Link to={`/certificate/${course.id}`}>
                      <Award className="mr-2 h-4 w-4" /> {t('View certificate')}
                    </Link>
                  </Button>
                )}
              </>
            ) : (
              <Button size="lg" className="rounded-full" onClick={handleEnroll}>
                <GraduationCap className="mr-2 h-4 w-4" /> {t('Enroll for free')}
              </Button>
            )}
          </div>

          {prog?.enrolled && (analytics || timeSpent > 0) && (
            <div className="mt-5 flex flex-wrap gap-3">
              {timeSpent > 0 && (
                <div className="rounded-2xl border border-foreground/10 bg-background/60 px-4 py-3 backdrop-blur">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    <Clock className="h-3 w-3" /> {t('Time spent')}
                  </div>
                  <p className="mt-1 font-display text-lg font-extrabold">
                    {timeSpent >= 3600
                      ? `${(timeSpent / 3600).toFixed(1)}h`
                      : `${Math.max(1, Math.round(timeSpent / 60))} min`}
                  </p>
                </div>
              )}
              {analytics && analytics.attempts > 0 && (
                <div className="rounded-2xl border border-foreground/10 bg-background/60 px-4 py-3 backdrop-blur">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    <Target className="h-3 w-3" /> {t('Quiz accuracy')}
                  </div>
                  <p className="mt-1 font-display text-lg font-extrabold">{analytics.accuracy}%</p>
                  <p className="text-[10px] text-muted-foreground">
                    {analytics.correct}/{analytics.attempts} {t('correct')}
                  </p>
                </div>
              )}
              {analytics && analytics.weakest.length > 0 && (
                <div className="rounded-2xl border border-amber-500/25 bg-background/60 px-4 py-3 backdrop-blur">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    <TrendingDown className="h-3 w-3" /> {t('Needs review')}
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {analytics.weakest.map((w) => {
                      const lesson = course.modules
                        .flatMap((m) => m.lessons)
                        .find((l) => l.id === w.lessonId);
                      return (
                        <p key={w.lessonId} className="text-xs font-semibold">
                          {lesson?.title ?? w.lessonId}
                          <span className="ml-1 font-normal text-muted-foreground">×{w.count}</span>
                        </p>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {prog?.enrolled && prog.total > 0 && (
            <div className="mt-5 max-w-md">
              <div className="flex justify-between text-xs font-bold">
                <span>{prog.pct}% {t('completed')}</span>
                <span>{prog.done}/{prog.total} {t('lessons')}</span>
              </div>
              <Progress value={prog.pct} className="mt-1.5 h-2" />
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* left: curriculum */}
        <div className="lg:col-span-2">
          <h2 className="font-display text-lg font-extrabold">{t('Curriculum')}</h2>
          <div className="mt-4 space-y-3">
            {course.modules.map((m, mi) => {
              const open = openModule === m.id;
              const doneInModule = m.lessons.filter((l) => isLessonDone(user.id, course.id, l.id)).length;
              return (
                <div key={m.id} className="soft-card overflow-hidden">
                  <button
                    className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-violet-500/5"
                    onClick={() => setOpenModule(open ? null : m.id)}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-sm font-extrabold text-primary">
                      {mi + 1}
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-bold">{m.title}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {m.lessons.length} {t('lessons')} · {doneInModule}/{m.lessons.length} {t('done')}
                      </span>
                    </span>
                    <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <ul className="border-t px-4 py-2">
                      {m.lessons.map((l) => {
                        const done = isLessonDone(user.id, course.id, l.id);
                        return (
                          <li key={l.id}>
                            <button
                              disabled={!prog?.enrolled}
                              onClick={() => prog?.enrolled && navigate(`/learn/${course.id}/${l.id}`)}
                              className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left text-sm transition-colors enabled:hover:bg-violet-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {done ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                              ) : (
                                <Circle className="h-4 w-4 shrink-0 text-muted-foreground/40" />
                              )}
                              <span className={`flex-1 ${done ? 'text-muted-foreground line-through' : ''}`}>{l.title}</span>
                              <span className="text-[11px] font-semibold text-muted-foreground">{l.minutes} min</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* right: instructor + meta */}
        <div className="space-y-5">
          <div className="soft-card p-5">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground">{t('Instructor')}</h3>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-sm font-extrabold text-primary">
                {course.instructor.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
              </span>
              <div>
                <p className="text-sm font-bold">{course.instructor.name}</p>
                <p className="text-xs text-muted-foreground">{course.instructor.role}</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{course.instructor.bio}</p>
          </div>

          <div className="soft-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold">
              <Target className="h-4 w-4 text-primary" /> {t('What you will learn')}
            </h3>
            <ul className="mt-3 space-y-2">
              {course.objectives.map((o) => (
                <li key={o} className="flex items-start gap-2 text-xs leading-relaxed">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" /> {o}
                </li>
              ))}
            </ul>
          </div>

          <div className="soft-card p-5">
            <h3 className="text-sm font-extrabold">{t('Skills you will gain')}</h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {course.skills.map((s) => (
                <span key={s} className="rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-semibold text-violet-600">{s}</span>
              ))}
            </div>
            <h3 className="mt-4 text-sm font-extrabold">{t('Prerequisites')}</h3>
            <ul className="mt-2 space-y-1.5">
              {course.prerequisites.map((p) => (
                <li key={p} className="text-xs text-muted-foreground">· {p}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
