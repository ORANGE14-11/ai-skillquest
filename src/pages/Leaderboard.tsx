import { useMemo } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { store } from '@/lib/store';
import { userAssessments } from '@/services/assessmentService';
import { submissions } from '@/services/platformService';
import { xpFor, levelForXp, streakFor, reconcileXp } from '@/services/gamificationService';
import { LEARNING_PATHS } from '@/data/paths';
import { useT } from '@/i18n';
import { Crown, Flame, Medal, Sparkles } from 'lucide-react';

interface Row {
  userId: string;
  name: string;
  avatar?: string;
  xp: number;
  level: number;
  streak: number;
  assessments: number;
}

const RANK_STYLE = [
  'from-amber-300 to-yellow-500',
  'from-slate-200 to-slate-400',
  'from-orange-300 to-amber-600',
];

export default function Leaderboard() {
  const { user } = useAuth();
  const t = useT();

  const rows = useMemo<Row[]>(() => {
    if (!user) return [];
    const users = store.listUsers().filter((u) => u.role !== 'TEACHER' && u.role !== 'ADMIN');
    return users
      .map((u) => {
        reconcileXp(u.id, {
          assessments: userAssessments(u.id).length,
          quizSubs: submissions.byStudent(u.id).length,
        });
        const xp = xpFor(u.id);
        return {
          userId: u.id,
          name: u.name,
          avatar: u.avatar,
          xp,
          level: levelForXp(xp).level,
          streak: streakFor(u.id),
          assessments: userAssessments(u.id).length,
        };
      })
      .sort((a, b) => b.xp - a.xp);
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  const myIndex = rows.findIndex((r) => r.userId === user.id);
  const myRow = myIndex >= 0 ? rows[myIndex] : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="text-center">
        <h1 className="font-display text-2xl font-extrabold tracking-tight">{t('Leaderboard')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('Ranked by XP earned from assessments, quizzes, projects and achievements.')}
        </p>
      </div>

      {/* podium top 3 */}
      <div className="mt-8 grid grid-cols-3 items-end gap-3">
        {[1, 0, 2].map((idx) => {
          const row = rows[idx];
          if (!row) return <div key={idx} />;
          const h = idx === 0 ? 'h-40' : 'h-28';
          return (
            <div key={row.userId} className="flex flex-col items-center">
              <div className="relative">
                <span className={`flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${RANK_STYLE[idx]} text-lg font-extrabold text-white shadow-lg ring-4 ring-white`}>
                  {row.avatar ? <img src={row.avatar} alt={row.name} className="h-full w-full object-cover" /> : row.name.slice(0, 2).toUpperCase()}
                </span>
                {idx === 0 && <Crown className="absolute -top-5 left-1/2 h-5 w-5 -translate-x-1/2 fill-amber-400 text-amber-400" />}
              </div>
              <p className="mt-2 max-w-full truncate text-xs font-bold">{row.name}</p>
              <p className="text-[11px] font-bold text-primary">{row.xp} XP</p>
              <div className={`mt-2 w-full rounded-t-2xl bg-gradient-to-b ${RANK_STYLE[idx]} ${h} flex items-start justify-center pt-2 text-white`}>
                <span className="font-display text-xl font-extrabold">{idx + 1}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* table */}
      <div className="soft-card mt-6 divide-y">
        {rows.slice(3, 15).map((row, i) => (
          <div key={row.userId} className={`flex items-center gap-3 px-5 py-3 ${row.userId === user.id ? 'bg-violet-500/10/70' : ''}`}>
            <span className="w-6 text-center text-sm font-extrabold text-muted-foreground">{i + 4}</span>
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-500/20 to-sky-500/20 text-xs font-extrabold text-primary">
              {row.avatar ? <img src={row.avatar} alt={row.name} className="h-full w-full object-cover" /> : row.name.slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">
                {row.name} {row.userId === user.id && <span className="text-[10px] font-extrabold text-primary">· {t('You')}</span>}
              </p>
              <p className="text-[11px] text-muted-foreground">Lv.{row.level} · {row.assessments} {t('assessments')}</p>
            </div>
            <span className="flex items-center gap-1 text-xs font-bold text-orange-500">
              <Flame className="h-3.5 w-3.5" /> {row.streak}
            </span>
            <span className="w-16 text-right text-sm font-extrabold text-primary">{row.xp}</span>
          </div>
        ))}
      </div>

      {/* my rank */}
      {myRow && myIndex >= 15 && (
        <div className="soft-card mt-4 flex items-center gap-3 border-2 border-primary/30 px-5 py-4">
          <Medal className="h-5 w-5 text-primary" />
          <p className="text-sm font-bold">
            {t('Your rank')}: #{myIndex + 1} — {myRow.xp} XP
          </p>
          <Sparkles className="ml-auto h-4 w-4 text-amber-400" />
        </div>
      )}

      {/* recommended catch-up */}
      {myRow && rows[0] && myRow.xp < rows[0].xp && (
        <p className="mt-4 text-center text-xs text-muted-foreground">
          {t('Tip: enrolling in')} <span className="font-bold text-primary">{LEARNING_PATHS[0].title}</span> {t('and completing lessons is the fastest way to climb.')}
        </p>
      )}
    </div>
  );
}
