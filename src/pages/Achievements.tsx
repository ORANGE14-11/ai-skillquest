import { Navigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { unlockedAchievements } from '@/services/platformService';
import { xpFor } from '@/services/gamificationService';
import { ACHIEVEMENTS } from '@/types';
import Mascot from '@/components/Mascot';
import { Progress } from '@/components/ui/progress';
import { useT } from '@/i18n';
import { Lock, Trophy } from 'lucide-react';

export default function Achievements() {
  const { user } = useAuth();
  const t = useT();

  if (!user) return <Navigate to="/login" replace />;

  const unlocked = new Set(unlockedAchievements(user.id));
  const total = ACHIEVEMENTS.length;
  const got = unlocked.size;
  const pct = Math.round((got / total) * 100);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* header banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#5425E8] to-[#9B7BFF] p-8 text-white shadow-xl shadow-violet-200">
        <div className="absolute -right-6 -top-8 opacity-95">
          <Mascot size={150} withBook={false} />
        </div>
        <div className="relative max-w-sm">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-200">
            <Trophy className="h-4 w-4" /> {t('Achievements')}
          </p>
          <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight">
            {got} / {total} {t('unlocked')}
          </h1>
          <div className="mt-4">
            <Progress value={pct} className="h-2 bg-white/25 [&>div]:bg-card" />
            <p className="mt-2 text-xs text-violet-500/20">
              {t('Unlocked by learning, not luck.')} · {xpFor(user.id)} XP {t('earned')}
            </p>
          </div>
        </div>
      </div>

      {/* badges */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((a) => {
          const has = unlocked.has(a.code);
          return (
            <div
              key={a.code}
              className={`soft-card flex items-center gap-4 p-5 transition-all ${has ? '' : 'opacity-55'}`}
            >
              <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-md ${
                has ? 'bg-gradient-to-br from-amber-300 to-orange-400' : 'bg-muted'
              }`}>
                {has ? a.icon : <Lock className="h-5 w-5 text-muted-foreground" />}
              </span>
              <div className="min-w-0">
                <p className={`text-sm font-bold ${has ? '' : 'text-muted-foreground'}`}>{a.name}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{a.desc}</p>
                {has && <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-600">+120 XP · {t('Unlocked')}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
