import { useEffect, useMemo } from 'react';
import { Link, Navigate } from 'react-router';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from '@/hooks/useAuth';
import { userAssessments } from '@/services/assessmentService';
import { unlockedAchievements, submissions } from '@/services/platformService';
import {
  reconcileXp, xpFor, xpEventsFor, levelForXp, streakFor, weekActivity,
  recordActivity,
} from '@/services/gamificationService';
import { PROJECTS, type TileTone } from '@/data/paths';
import { myEnrollments, progressFor, allCourses } from '@/services/courseService';
import { ACHIEVEMENTS } from '@/types';
import Mascot from '@/components/Mascot';
import PathIcon from '@/components/PathIcon';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n';
import {
  ArrowRight, BookOpenCheck, Bot, CalendarDays, Code2, Flame, Hammer, Medal,
  Play, Route, Sparkles, Star, Trophy, Zap,
} from 'lucide-react';

const TONE_TEXT: Record<TileTone, string> = {
  purple: 'text-violet-600', blue: 'text-sky-600', mint: 'text-emerald-600',
  peach: 'text-orange-500', rose: 'text-pink-500', sky: 'text-cyan-600',
};

export default function Dashboard() {
  const { user } = useAuth();
  const t = useT();

  const completed = useMemo(() => (user ? userAssessments(user.id) : []), [user]);
  const quizCount = useMemo(() => (user ? submissions.byStudent(user.id).length : 0), [user]);

  useEffect(() => {
    if (!user) return;
    reconcileXp(user.id, { assessments: completed.length, quizSubs: quizCount });
    recordActivity(user.id, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (!user) return <Navigate to="/login" replace />;

  const latest = completed[0];
  const xp = xpFor(user.id);
  const lvl = levelForXp(xp);
  const streak = streakFor(user.id);
  const week = weekActivity(user.id);
  const unlocked = new Set(unlockedAchievements(user.id));
  const recentAchievements = ACHIEVEMENTS.filter((a) => unlocked.has(a.code)).slice(-3);
  const enrollments = myEnrollments(user.id);
  const catalog = allCourses(user.id);
  const courseProg = (id: string) => {
    const c = catalog.find((x) => x.id === id);
    return c ? progressFor(user.id, c) : null;
  };
  const xpEvents = xpEventsFor(user.id, 4);
  const overallProgress = enrollments.length
    ? Math.round(enrollments.reduce((s, e) => {
        const p = courseProg(e.courseId);
        return s + (p && p.total ? p.done / p.total : 0);
      }, 0) / enrollments.length * 100)
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="grid gap-6 xl:grid-cols-[1fr_330px]">
        {/* ── main column ── */}
        <div className="min-w-0 space-y-6">
          {/* welcome banner */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#5425E8] via-[#6A45F5] to-[#9B7BFF] p-7 text-white shadow-xl shadow-violet-200 sm:p-9">
            <div className="absolute -right-8 -top-12 opacity-90 sm:right-6 sm:top-1/2 sm:-translate-y-1/2">
              <Mascot size={170} withBook={false} className="drop-shadow-xl" />
            </div>
            <div className="absolute -left-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-xl" aria-hidden />
            <div className="relative max-w-md">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-200">
                {t('Welcome back')}, {user.name.split(' ')[0]} 👋
              </p>
              <h1 className="font-display mt-2 text-3xl font-extrabold leading-tight tracking-tight">
                {t('Keep growing,')} <br className="hidden sm:block" />
                {latest ? `${t('Level')} ${lvl.level} ${t('hunter')}` : t('future AI expert')}
              </h1>
              <p className="mt-2 text-sm text-violet-500/20">
                {latest
                  ? t('Latest assessment') + `: ${latest.scores!.overall}/100 · ${latest.scores!.level}`
                  : t('Take your first adaptive assessment to unlock your competency profile.')}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button className="rounded-full bg-card px-6 text-primary hover:bg-violet-500/10" asChild>
                  <Link to={latest ? '/paths' : '/assessment/start'}>
                    <Play className="mr-1.5 h-4 w-4" /> {latest ? t('Continue learning') : t('Start assessment')}
                  </Link>
                </Button>
                <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold">
                  <Flame className="h-4 w-4 text-amber-300" /> {streak} {t('day streak')}
                </span>
              </div>
            </div>
          </section>

          {/* quick actions */}
          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { icon: Route, title: t('Start a Learning Path'), to: '/paths', tone: 'tile-purple text-violet-600' },
              { icon: Code2, title: t('Try Practice Problems'), to: '/assessment/start', tone: 'tile-blue text-sky-600' },
              { icon: Hammer, title: t('Build a Project'), to: '/projects', tone: 'tile-mint text-emerald-600' },
              { icon: Bot, title: t('Meet the AI Tutor'), to: '/tutor', tone: 'tile-peach text-orange-500' },
            ].map((a) => (
              <Link key={a.title} to={a.to} className="soft-card group flex items-center gap-3 p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${a.tone.split(' ')[0]}`}>
                  <a.icon className={`h-5.5 w-5.5 ${a.tone.split(' ')[1]}`} />
                </span>
                <span className="text-sm font-bold leading-tight">{a.title}</span>
              </Link>
            ))}
          </section>

          {/* learning paths */}
          <section>
            <div className="flex items-end justify-between">
              <div>
                <h2 className="font-display text-lg font-extrabold tracking-tight">{t('Learning Paths')}</h2>
                <p className="text-xs text-muted-foreground">{t('Structured courses to help you master AI step by step.')}</p>
              </div>
              <Link to="/paths" className="flex items-center gap-1 text-xs font-bold text-primary hover:underline">
                {t('View all')} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {catalog.slice(0, 4).map((p) => {
                const prog = courseProg(p.id);
                const pct = prog ? prog.pct : 0;
                return (
                  <Link key={p.id} to={`/courses/${p.id}`} className="soft-card group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl">
                    <div className={`tile-${p.tone} flex h-24 items-center justify-center`}>
                      <PathIcon name={p.icon} className={`h-10 w-10 ${TONE_TEXT[p.tone]} transition-transform group-hover:scale-110`} />
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-bold">{p.title}</h3>
                      <p className="text-xs text-muted-foreground">{p.tagline}</p>
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-muted-foreground">{prog && prog.pct > 0 ? `${pct}%` : t('Not started')}</span>
                          {prog && prog.enrolled ? <span className="text-primary">{prog.done}/{prog.total}</span> : null}
                        </div>
                        <div className="mt-1 h-1.5 w-full rounded-full bg-violet-500/15">
                          <div className="h-1.5 rounded-full bg-gradient-to-r from-[#5425E8] to-[#9B7BFF] transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* projects */}
          <section>
            <div className="flex items-end justify-between">
              <div>
                <h2 className="font-display text-lg font-extrabold tracking-tight">{t('Featured Projects')}</h2>
                <p className="text-xs text-muted-foreground">{t('Get hands-on experience with real-world projects.')}</p>
              </div>
              <Link to="/projects" className="flex items-center gap-1 text-xs font-bold text-primary hover:underline">
                {t('View all')} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {PROJECTS.slice(0, 4).map((p) => (
                <Link key={p.id} to="/projects" className="soft-card group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl">
                  <div className={`tile-${p.tone} flex h-24 items-center justify-center`}>
                    <PathIcon name={p.icon} className={`h-10 w-10 ${TONE_TEXT[p.tone]} transition-transform group-hover:scale-110`} />
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{p.category}</p>
                    <h3 className="mt-0.5 text-sm font-bold">{p.title}</h3>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-bold text-violet-600">{p.difficulty}</span>
                      <span className="text-[10px] font-bold text-emerald-600">+{p.xp} XP</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* weekly performance */}
          <section className="soft-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-extrabold tracking-tight">{t('Weekly performance')}</h2>
              <span className="flex items-center gap-1.5 rounded-full bg-violet-500/10 px-3 py-1 text-[11px] font-bold text-primary">
                <CalendarDays className="h-3.5 w-3.5" /> {t('This week')}
              </span>
            </div>
            <div className="mt-4 h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={week} margin={{ top: 4, right: 8, left: -22, bottom: 0 }}>
                  <defs>
                    <linearGradient id="wk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7655FF" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#7655FF" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    cursor={{ stroke: 'hsl(var(--primary))' }}
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid hsl(var(--border))',
                      background: 'hsl(var(--popover))',
                      color: 'hsl(var(--popover-foreground))',
                      fontSize: 12,
                      boxShadow: '0 8px 24px rgba(84,37,232,.12)',
                    }}
                    formatter={(v: number) => [`${v} min`, t('Learning time')]}
                  />
                  <Area type="monotone" dataKey="minutes" stroke="#5425E8" strokeWidth={2.5} fill="url(#wk)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        {/* ── right column ── */}
        <div className="space-y-6">
          {/* progress ring */}
          <section className="soft-card p-6 text-center">
            <h2 className="font-display text-sm font-extrabold tracking-tight">{t('My Progress')}</h2>
            <div className="relative mx-auto mt-4 h-36 w-36">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#EFE9FF" strokeWidth="11" />
                <circle
                  cx="60" cy="60" r="52" fill="none" stroke="url(#ringGrad)" strokeWidth="11"
                  strokeLinecap="round" strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - overallProgress / 100)}
                  className="transition-all duration-700"
                />
                <defs>
                  <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#5425E8" />
                    <stop offset="1" stopColor="#9B7BFF" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-extrabold text-primary">{overallProgress}%</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{t('Overall')}</span>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 divide-x">
              {[
                { icon: BookOpenCheck, v: enrollments.length, l: t('Courses') },
                { icon: Zap, v: xp, l: t('XP') },
                { icon: Trophy, v: unlocked.size, l: t('Badges') },
              ].map((s) => (
                <div key={s.l} className="px-1">
                  <s.icon className="mx-auto h-4 w-4 text-primary" />
                  <p className="mt-1 font-display text-lg font-extrabold">{s.v}</p>
                  <p className="text-[10px] font-semibold text-muted-foreground">{s.l}</p>
                </div>
              ))}
            </div>
          </section>

          {/* level + streak card */}
          <section className="soft-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-muted-foreground">{t('Current level')}</p>
                <p className="font-display text-2xl font-extrabold text-primary">Lv. {lvl.level}</p>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1.5 text-xs font-bold text-orange-500">
                <Flame className="h-4 w-4" /> {streak} {t('days')}
              </span>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-[11px] font-semibold text-muted-foreground">
                <span>{lvl.into} XP</span>
                <span>{lvl.next} XP</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-violet-500/15">
                <div className="h-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400" style={{ width: `${Math.min(100, (lvl.into / lvl.next) * 100)}%` }} />
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                {lvl.next - lvl.into} XP {t('to level')} {lvl.level + 1}
              </p>
            </div>
            {xpEvents.length > 0 && (
              <ul className="mt-4 space-y-2 border-t pt-3">
                {xpEvents.map((e) => (
                  <li key={e.id} className="flex items-center gap-2 text-xs">
                    <Medal className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">{e.reason.startsWith('assessment') || e.reason.startsWith('quiz') || e.reason.startsWith('ach') ? e.reason.split('-')[0] : e.reason}</span>
                    <span className="font-bold text-emerald-600">+{e.amount}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* recent achievements */}
          <section className="soft-card p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-extrabold tracking-tight">{t('Recent Achievements')}</h3>
              <Link to="/achievements" className="text-[11px] font-bold text-primary hover:underline">{t('View all')}</Link>
            </div>
            <div className="mt-3 space-y-3">
              {recentAchievements.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  {t('No achievements yet — complete an assessment to earn your first badge!')}
                </p>
              ) : (
                recentAchievements.map((a) => (
                  <div key={a.code} className="flex items-center gap-3 rounded-xl bg-violet-500/10/70 p-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-orange-400 text-lg shadow">
                      {a.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{a.name}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{a.desc}</p>
                    </div>
                    <Star className="ml-auto h-4 w-4 shrink-0 fill-amber-400 text-amber-400" />
                  </div>
                ))
              )}
            </div>
          </section>

          {/* next skill CTA */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#7655FF] to-[#5425E8] p-5 text-white">
            <Sparkles className="absolute -right-3 -top-3 h-20 w-20 text-white/15" aria-hidden />
            <h3 className="font-display text-sm font-extrabold">{t('Ready for your next skill?')}</h3>
            <p className="mt-1 text-xs text-violet-500/20">
              {t('Explore more courses and level up your abilities!')}
            </p>
            <Button size="sm" className="mt-3 rounded-full bg-card text-primary hover:bg-violet-500/10" asChild>
              <Link to="/paths">{t('Explore Now')} →</Link>
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
