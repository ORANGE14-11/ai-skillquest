import { useMemo, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import type { TileTone } from '@/data/paths';
import { courseLessonsTotal } from '@/data/courses';
import { allCourses, enroll, isEnrolled, progressFor } from '@/services/courseService';
import PathIcon from '@/components/PathIcon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n';
import { ArrowRight, BookOpen, Clock, Play, Search, Star, Users } from 'lucide-react';

const TONE_TEXT: Record<TileTone, string> = {
  purple: 'text-violet-600', blue: 'text-sky-600', mint: 'text-emerald-600',
  peach: 'text-orange-500', rose: 'text-pink-500', sky: 'text-cyan-600',
};

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'] as const;
const SORTS = ['popular', 'rating', 'shortest'] as const;

export default function LearningPaths() {
  const { user } = useAuth();
  const t = useT();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('All');
  const [sort, setSort] = useState<(typeof SORTS)[number]>('popular');
  const [nonce, setNonce] = useState(0);

  const courses = useMemo(() => allCourses(user?.id), [user?.id, nonce]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = courses.filter((c) => {
      if (level !== 'All' && c.level !== level) return false;
      if (!q) return true;
      return [c.title, c.tagline, c.description, c.instructor.name, ...c.skills]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
    return [...list].sort((a, b) => {
      if (sort === 'rating') return b.rating - a.rating;
      if (sort === 'shortest') return a.weeks - b.weeks;
      return b.learners - a.learners;
    });
  }, [courses, query, level, sort]);

  if (!user) return <Navigate to="/login" replace />;

  const handleEnroll = (courseId: string, title: string) => {
    enroll(user.id, courseId);
    setNonce((n) => n + 1);
    toast.success(t('Enrolled!'), { description: title });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{t('Course Catalog')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('Structured journeys from your first line of code to production AI systems.')}
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Search courses, skills, instructors…')}
            className="h-10 w-64 rounded-full border border-violet-500/20 bg-card pl-10 pr-4 text-sm outline-none transition-all focus:border-primary/40 focus:ring-4 focus:ring-violet-500/20"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {LEVELS.map((l) => (
          <button
            key={l}
            onClick={() => setLevel(l)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
              level === l ? 'bg-primary text-white shadow-md shadow-violet-200' : 'bg-card text-muted-foreground hover:bg-violet-500/10 hover:text-primary'
            }`}
          >
            {l === 'All' ? t('All levels') : t(l)}
          </button>
        ))}
        <span className="mx-2 h-5 w-px bg-border" />
        {SORTS.map((s) => (
          <button
            key={s}
            onClick={() => setSort(s)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
              sort === s ? 'bg-violet-500/15 text-primary' : 'text-muted-foreground hover:text-primary'
            }`}
          >
            {t(s === 'popular' ? 'Most popular' : s === 'rating' ? 'Top rated' : 'Shortest')}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => {
          const totalLessons = courseLessonsTotal(c);
          const enrolled = isEnrolled(user.id, c.id);
          const prog = enrolled ? progressFor(user.id, c) : null;
          return (
            <div key={c.id} className="soft-card group flex flex-col overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl">
              <div className={`tile-${c.tone} relative flex h-36 items-center justify-center`}>
                <PathIcon name={c.icon} className={`h-14 w-14 ${TONE_TEXT[c.tone]} transition-transform group-hover:scale-110`} />
                <span className="absolute left-4 top-4 rounded-full bg-card/85 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-foreground/80 backdrop-blur">
                  {t(c.level)}
                </span>
                <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-card/85 px-2.5 py-1 text-[11px] font-bold backdrop-blur">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {c.rating.toFixed(1)}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold leading-snug">{c.title}</h3>
                  {c.custom && <Badge variant="secondary" className="shrink-0 text-[10px]">{t('New')}</Badge>}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{c.tagline}</p>

                <div className="mt-2.5 flex items-center gap-2 text-[11px] font-semibold text-muted-foreground">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 text-[10px] font-extrabold text-primary">
                    {c.instructor.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                  </span>
                  {c.instructor.name}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.skills.slice(0, 3).map((s) => (
                    <span key={s} className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-600">{s}</span>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-4 text-[11px] font-semibold text-muted-foreground">
                  <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> {c.modules.length} {t('modules')} · {totalLessons} {t('lessons')}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {c.weeks} {t('weeks')}</span>
                  <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {(c.learners / 1000).toFixed(1)}k</span>
                </div>

                {prog && prog.total > 0 && (
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-primary">{prog.pct}%</span>
                      <span className="text-muted-foreground">{prog.done}/{prog.total} {t('lessons')}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-violet-500/15">
                      <div className="h-1.5 rounded-full bg-gradient-to-r from-[#5425E8] to-[#9B7BFF]" style={{ width: `${prog.pct}%` }} />
                    </div>
                  </div>
                )}

                <div className="mt-4 flex gap-2 border-t pt-4">
                  {enrolled ? (
                    <Button size="sm" className="flex-1 rounded-full" asChild>
                      <Link to={`/courses/${c.id}`}>
                        <Play className="mr-1.5 h-3.5 w-3.5" />
                        {prog?.pct ? t('Continue') : t('Start learning')}
                      </Link>
                    </Button>
                  ) : (
                    <>
                      <Button size="sm" variant="outline" className="flex-1 rounded-full bg-card" onClick={() => handleEnroll(c.id, c.title)}>
                        {t('Enroll')} <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" className="rounded-full" asChild>
                        <Link to={`/courses/${c.id}`}>{t('Details')}</Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="soft-card mt-6 p-12 text-center">
          <p className="text-sm text-muted-foreground">{t('No courses match your search — try another keyword.')}</p>
          <Link to="/paths" className="mt-2 inline-block text-xs font-bold text-primary hover:underline">{t('Clear search')}</Link>
        </div>
      )}
    </div>
  );
}
