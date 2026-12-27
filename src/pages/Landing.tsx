import { Link, Navigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { PROJECTS, type TileTone } from '@/data/paths';
import { COURSES, courseLessonsTotal } from '@/data/courses';
import { COMPETENCIES } from '@/data/content';
import Mascot from '@/components/Mascot';
import PathIcon from '@/components/PathIcon';
import { useT } from '@/i18n';
import {
  ArrowRight, Sparkles, Play, Users, Star, Route, Code2, Hammer, Bot,
  MessagesSquare, ListChecks, Radar, GraduationCap, BookOpenCheck, Trophy,
} from 'lucide-react';

const TONE_TEXT: Record<TileTone, string> = {
  purple: 'text-violet-600', blue: 'text-sky-600', mint: 'text-emerald-600',
  peach: 'text-orange-500', rose: 'text-pink-500', sky: 'text-cyan-600',
};

export default function Landing() {
  const { user } = useAuth();
  const t = useT();
  if (user) return <Navigate to="/dashboard" replace />;

  const totalLessons = COURSES.reduce((s, c) => s + courseLessonsTotal(c), 0);
  const totalLearners = COURSES.reduce((s, c) => s + c.learners, 0);

  return (
    <div>
      {/* ── hero ── */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="animate-rise text-center lg:text-left">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-card px-4 py-1.5 text-xs font-semibold text-primary shadow-sm ring-1 ring-violet-500/20 lg:mx-0">
              <Sparkles className="h-3.5 w-3.5" />
              {t('AI-Powered Adaptive Learning Platform')}
            </div>
            <h1 className="font-display mt-5 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              {t('Learn.')} <span className="gradient-text">{t('Practice.')}</span> {t('Grow.')}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground lg:mx-0">
              {t('Your personal AI learning journey, from beginner to expert — adaptive assessments, an AI tutor that reads your documents, hands-on projects, and a path that levels with you.')}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Button size="lg" className="rounded-full px-7 shadow-lg shadow-violet-300/40" asChild>
                <Link to="/register">
                  {t('Start Learning')} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full px-7 bg-card/70" asChild>
                <Link to="/login">{t('Sign in')}</Link>
              </Button>
            </div>
            <div className="mx-auto mt-10 grid max-w-md grid-cols-3 gap-3 lg:mx-0">
              {[
                { v: `${totalLessons}+`, l: t('Lessons') },
                { v: `${COURSES.length}`, l: t('Learning paths') },
                { v: `${Math.round(totalLearners / 1000)}k`, l: t('Learners') },
              ].map((s) => (
                <div key={s.l} className="soft-card px-4 py-3 text-center">
                  <p className="font-display text-2xl font-extrabold text-primary">{s.v}</p>
                  <p className="text-[11px] font-medium text-muted-foreground">{s.l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* hero artwork */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-8 rounded-full bg-gradient-to-br from-violet-200/70 via-sky-100/60 to-transparent blur-2xl" aria-hidden />
            <div className="glass animate-float-slow relative overflow-hidden rounded-[2rem] px-8 pb-4 pt-10">
              <Mascot size={300} className="mx-auto w-full max-w-[300px]" />
              <div className="mt-2 flex items-center justify-between rounded-2xl bg-card/80 px-4 py-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">AI SkillQuest</p>
                  <p className="font-display text-sm font-bold text-primary">{t('Your study buddy, 24/7')}</p>
                </div>
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500/100" />
                </span>
              </div>
            </div>
            <div className="glass animate-float absolute -left-4 top-10 hidden rounded-2xl px-4 py-3 sm:block">
              <p className="flex items-center gap-1.5 text-xs font-bold text-primary"><Trophy className="h-3.5 w-3.5" /> +120 XP</p>
            </div>
            <div className="glass animate-float absolute -right-2 bottom-24 hidden rounded-2xl px-4 py-3 sm:block" style={{ animationDelay: '1.2s' }}>
              <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-600"><BookOpenCheck className="h-3.5 w-3.5" /> {t('Lesson complete!')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── quick actions strip ── */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Route, title: t('Start a Learning Path'), desc: t('Structured courses, step by step'), to: '/register', tone: 'tile-purple text-violet-600' },
            { icon: Code2, title: t('Try Practice Problems'), desc: t('Adaptive questions that scale'), to: '/register', tone: 'tile-blue text-sky-600' },
            { icon: Hammer, title: t('Build a Project'), desc: t('Real-world AI & dev projects'), to: '/register', tone: 'tile-mint text-emerald-600' },
            { icon: Bot, title: t('Explore AI Tools'), desc: t('Quiz generator, summarizer & more'), to: '/register', tone: 'tile-peach text-orange-500' },
          ].map((a) => (
            <Link key={a.title} to={a.to} className="soft-card group flex items-center gap-4 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${a.tone.split(' ')[0]}`}>
                <a.icon className={`h-6 w-6 ${a.tone.split(' ')[1]}`} />
              </span>
              <span>
                <span className="block text-sm font-bold">{a.title}</span>
                <span className="block text-xs text-muted-foreground">{a.desc}</span>
              </span>
              <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>

      {/* ── learning paths preview ── */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight">{t('Learning Paths')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t('Structured courses to help you master AI step by step.')}</p>
          </div>
          <Link to="/register" className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline sm:flex">
            {t('View all')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {COURSES.slice(0, 4).map((p) => (
            <div key={p.id} className="soft-card group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl">
              <div className={`tile-${p.tone} flex h-32 items-center justify-center`}>
                <PathIcon name={p.icon} className={`h-12 w-12 ${TONE_TEXT[p.tone]} transition-transform group-hover:scale-110`} />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <BadgePill>{p.level}</BadgePill>
                  <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {p.rating.toFixed(1)}
                  </span>
                </div>
                <h3 className="mt-2 font-bold">{p.title}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{p.tagline}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Play className="h-3.5 w-3.5" /> {courseLessonsTotal(p)} {t('lessons')}</span>
                  <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {(p.learners / 1000).toFixed(1)}k</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── how it works ── */}
      <section className="mt-20 bg-gradient-to-b from-violet-500/10 to-transparent py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-center text-2xl font-extrabold tracking-tight">{t('How SkillQuest works')}</h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">{t('Four phases, one personalized leveling plan.')}</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Radar, step: t('Phase 1'), title: t('Adaptive Assessment'), desc: t('The engine probes your weakest skills and adjusts difficulty after every answer — across six AI competency dimensions.') },
              { icon: MessagesSquare, step: t('Phase 2'), title: t('Dialogue Interview'), desc: t('The AI interviews you about real scenarios and grades the reasoning in your replies, not just the conclusion.') },
              { icon: ListChecks, step: t('Phase 3'), title: t('Practical Trial'), desc: t('Hands-on tasks — prompt rescue, hallucination hunting, workflow design — graded against real rubrics.') },
              { icon: GraduationCap, step: t('Reward'), title: t('Plan & Certificate'), desc: t('Get a six-dimension radar profile, XP, achievements, and a 30-day personalized study plan.') },
            ].map((s, i) => (
              <div key={s.title} className="soft-card relative p-6">
                <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white">{s.step}</span>
                <s.icon className="mt-2 h-7 w-7 text-primary" />
                <h3 className="mt-3 font-bold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                <span className="absolute bottom-4 right-5 font-display text-3xl font-extrabold text-violet-500/20">{i + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── projects + competencies split ── */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight">{t('Featured Projects')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t('Get hands-on experience with real-world projects.')}</p>
            <div className="mt-6 space-y-4">
              {PROJECTS.slice(0, 3).map((p) => (
                <div key={p.id} className="soft-card flex items-center gap-4 p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg">
                  <span className={`tile-${p.tone} flex h-14 w-14 shrink-0 items-center justify-center rounded-xl`}>
                    <PathIcon name={p.icon} className={`h-7 w-7 ${TONE_TEXT[p.tone]}`} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{p.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{p.description}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {p.tech.slice(0, 3).map((tech) => (
                        <span key={tech} className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-600">{tech}</span>
                      ))}
                    </div>
                  </div>
                  <span className="ml-auto shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-600">+{p.xp} XP</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight">{t('Six AI Competencies')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t('Every learner is measured across six dimensions — and grows on all of them.')}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {COMPETENCIES.map((c) => (
                <div key={c.code} className="soft-card flex items-start gap-3 p-4">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white" style={{ backgroundColor: c.color }}>
                    {c.shortName.slice(0, 2)}
                  </span>
                  <div>
                    <p className="text-sm font-bold">{c.name}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{c.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#5425E8] via-[#6A45F5] to-[#8B5CF6] px-8 py-14 text-center text-white shadow-2xl shadow-violet-300/50">
          <div className="absolute -left-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-xl" aria-hidden />
          <div className="absolute -bottom-16 -right-8 h-56 w-56 rounded-full bg-white/10 blur-xl" aria-hidden />
          <Mascot size={110} withBook={false} className="mx-auto drop-shadow-xl" />
          <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight">{t('Ready to level up your AI skills?')}</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-violet-500/20">
            {t('Join thousands of learners. Your first adaptive assessment takes about 15 minutes.')}
          </p>
          <Button size="lg" className="mt-7 rounded-full bg-card px-8 text-primary hover:bg-violet-500/10" asChild>
            <Link to="/register">{t('Create free account')}</Link>
          </Button>
        </div>
      </section>

      {/* ── footer ── */}
      <footer className="border-t bg-card/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row">
          <p className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#5425E8] to-[#8B5CF6] text-white">
              <GraduationCap className="h-4 w-4" />
            </span>
            AI SkillQuest
          </p>
          <p>Learn · Practice · Grow — {t('an adaptive AI learning platform')}</p>
          <p>© 2026 Akatsuki Coders</p>
        </div>
      </footer>
    </div>
  );
}

function BadgePill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-bold text-violet-600">{children}</span>
  );
}
