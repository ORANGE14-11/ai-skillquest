import { useState } from 'react';
import { Navigate } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { PROJECTS, type TileTone } from '@/data/paths';
import { completeProject } from '@/services/gamificationService';
import PathIcon from '@/components/PathIcon';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n';
import { CheckCircle2, Clock, Github, ListChecks, Rocket } from 'lucide-react';

const TONE_TEXT: Record<TileTone, string> = {
  purple: 'text-violet-600', blue: 'text-sky-600', mint: 'text-emerald-600',
  peach: 'text-orange-500', rose: 'text-pink-500', sky: 'text-cyan-600',
};

export default function Projects() {
  const { user } = useAuth();
  const t = useT();
  const [doneIds, setDoneIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('asq_projects_done') ?? '[]');
    } catch { return []; }
  });
  const [filter, setFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');

  if (!user) return <Navigate to="/login" replace />;

  const markDone = (id: string, xp: number, title: string) => {
    const next = [...doneIds, id];
    setDoneIds(next);
    localStorage.setItem('asq_projects_done', JSON.stringify(next));
    completeProject(user.id, id, xp, title);
    toast.success(t('Project completed!'), { description: `${title} · +${xp} XP` });
  };

  const filtered = PROJECTS.filter((p) => filter === 'All' || p.difficulty === filter);
  const doneCount = doneIds.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{t('Projects')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('Hands-on projects that turn knowledge into portfolio.')} · {doneCount}/{PROJECTS.length} {t('completed')}
          </p>
        </div>
        <div className="flex gap-2">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((d) => (
            <button
              key={d}
              onClick={() => setFilter(d)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                filter === d ? 'bg-primary text-white shadow-md shadow-violet-200' : 'bg-card text-muted-foreground hover:bg-violet-500/10 hover:text-primary'
              }`}
            >
              {d === 'All' ? t('All levels') : t(d)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {filtered.map((p) => {
          const done = doneIds.includes(p.id);
          return (
            <div key={p.id} className={`soft-card group flex flex-col overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl ${done ? 'ring-2 ring-emerald-300' : ''}`}>
              <div className={`tile-${p.tone} relative flex h-32 items-center justify-center`}>
                <PathIcon name={p.icon} className={`h-12 w-12 ${TONE_TEXT[p.tone]} transition-transform group-hover:scale-110`} />
                {done && (
                  <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-emerald-500/100 px-2.5 py-1 text-[10px] font-extrabold text-white">
                    <CheckCircle2 className="h-3 w-3" /> {t('Done')}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{p.category}</p>
                <h3 className="mt-0.5 font-bold">{p.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{p.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.tech.map((tech) => (
                    <span key={tech} className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-600">{tech}</span>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-4 text-[11px] font-semibold text-muted-foreground">
                  <span className="flex items-center gap-1"><ListChecks className="h-3.5 w-3.5" /> {p.steps} {t('steps')}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {Math.round(p.minutes / 60)}h</span>
                  <span className="ml-auto font-extrabold text-emerald-600">+{p.xp} XP</span>
                </div>
                <div className="mt-4 flex gap-2 border-t pt-4">
                  {done ? (
                    <Button size="sm" variant="secondary" className="flex-1 rounded-full" disabled>
                      <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-emerald-500" /> {t('Completed')}
                    </Button>
                  ) : (
                    <Button size="sm" className="flex-1 rounded-full" onClick={() => markDone(p.id, p.xp, p.title)}>
                      <Rocket className="mr-1.5 h-3.5 w-3.5" /> {t('Mark complete')}
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="rounded-full bg-card px-3" title={t('Push to GitHub portfolio')} onClick={() => toast.info(t('Connect a GitHub account in Settings to publish your portfolio.'))}>
                    <Github className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
