import { useRef, useState } from 'react';
import { Navigate } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import LangToggle from '@/components/LangToggle';
import { useT } from '@/i18n';
import { applyTheme, effectiveIsDark, getThemePref, type ThemePref } from '@/lib/theme';
import { getNotifPrefs, saveNotifPrefs, type NotifPrefs } from '@/services/gamificationService';
import {
  BellRing, Camera, Download, Globe, KeyRound, Monitor, Moon, ShieldCheck, Sun, Trash2, UserRound, EyeOff,
} from 'lucide-react';

function Section({ icon: Icon, title, desc, children }: { icon: React.ComponentType<{ className?: string }>; title: string; desc: string; children: React.ReactNode }) {
  return (
    <section className="soft-card p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl tile-purple text-violet-600">
          <Icon className="h-4.5 w-4.5" />
        </span>
        <div>
          <h2 className="font-display text-sm font-extrabold tracking-tight">{title}</h2>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-primary' : 'bg-muted'}`}
      role="switch"
      aria-checked={on}
      aria-label={label}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  );
}

const THEME_OPTIONS: { id: ThemePref; icon: React.ComponentType<{ className?: string }>; label: string }[] = [
  { id: 'light', icon: Sun, label: 'Light' },
  { id: 'dark', icon: Moon, label: 'Dark' },
  { id: 'system', icon: Monitor, label: 'System' },
];

export default function SettingsPage() {
  const { user, updateProfile, logout } = useAuth();
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);

  const [pref, setPref] = useState<ThemePref>(() => getThemePref());
  const [dark, setDark] = useState(() => effectiveIsDark(getThemePref()));
  const [name, setName] = useState(user?.name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [goal, setGoal] = useState(user?.goal ?? '');
  const [prefs, setPrefs] = useState<NotifPrefs>(() => getNotifPrefs());

  if (!user) return <Navigate to="/login" replace />;

  const setTheme = (p: ThemePref) => {
    setPref(p);
    applyTheme(p);
    setDark(effectiveIsDark(p));
    toast.success(t('Appearance updated'));
  };

  const setPrefKey = (key: keyof NotifPrefs, v: boolean) => {
    const next = { ...prefs, [key]: v };
    setPrefs(next);
    saveNotifPrefs(next);
    toast.success(t('Preference saved'));
  };

  const saveProfile = () => {
    if (name.trim().length < 2) {
      toast.error(t('Name must be at least 2 characters.'));
      return;
    }
    if (bio.trim().length > 240) {
      toast.error(t('Bio must be under 240 characters.'));
      return;
    }
    updateProfile({ name: name.trim(), bio: bio.trim(), goal: goal.trim() });
    toast.success(t('Profile saved'));
  };

  const onAvatar = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) {
      toast.error(t('Image too large — please pick one under 2 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateProfile({ avatar: String(reader.result) });
      toast.success(t('Profile picture updated'));
    };
    reader.readAsDataURL(f);
  };

  const exportData = () => {
    const data: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith('asq_')) {
        try { data[k] = JSON.parse(localStorage.getItem(k)!); } catch { /* skip */ }
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `skillquest-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast.success(t('Your data has been exported.'));
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight">{t('Settings')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('Everything here saves immediately and applies across the whole app.')}</p>
      </div>

      {/* profile */}
      <Section icon={UserRound} title={t('Profile')} desc={t('How you appear to teachers and classmates.')}>
        <div className="flex items-center gap-4">
          <button
            onClick={() => fileRef.current?.click()}
            className="group relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-500/20 to-sky-500/20 ring-2 ring-border shadow"
            title={t('Change picture')}
          >
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
            ) : (
              <span className="font-display text-xl font-extrabold text-primary">{user.name.slice(0, 2).toUpperCase()}</span>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100">
              <Camera className="h-5 w-5 text-white" />
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onAvatar(e.target.files?.[0])} />
          <div className="flex-1 space-y-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold text-muted-foreground">{t('Full name')}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Full name')}
                className="h-10 w-full rounded-xl border border-violet-500/20 bg-card px-3 text-sm outline-none focus:border-primary/40 focus:ring-4 focus:ring-violet-500/20" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold text-muted-foreground">{t('Learning / career goal')}</span>
              <input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder={t('Learning / career goal')}
                className="h-10 w-full rounded-xl border border-violet-500/20 bg-card px-3 text-sm outline-none focus:border-primary/40 focus:ring-4 focus:ring-violet-500/20" />
            </label>
          </div>
        </div>
        <label className="mt-3 block">
          <span className="mb-1 block text-[11px] font-bold text-muted-foreground">{t('Short bio…')}</span>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder={t('Short bio…')}
            className="w-full resize-none rounded-xl border border-violet-500/20 bg-card p-3 text-sm outline-none focus:border-primary/40 focus:ring-4 focus:ring-violet-500/20" />
        </label>
        <Button className="mt-3 rounded-full" onClick={saveProfile}>{t('Save changes')}</Button>
      </Section>

      {/* account */}
      <Section icon={ShieldCheck} title={t('Account')} desc={t('Sign-in details and role.')}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-violet-500/10 px-4 py-3">
            <p className="text-[11px] font-bold text-muted-foreground">{t('Email')}</p>
            <p className="truncate text-sm font-semibold">{user.email}</p>
          </div>
          <div className="rounded-xl bg-violet-500/10 px-4 py-3">
            <p className="text-[11px] font-bold text-muted-foreground">{t('Role')}</p>
            <p className="text-sm font-semibold">{user.role}</p>
          </div>
        </div>
      </Section>

      {/* appearance */}
      <Section icon={dark ? Moon : Sun} title={t('Appearance')} desc={t('Theme is applied instantly and persists after refresh.')}>
        <div className="flex gap-2">
          {THEME_OPTIONS.map((o) => (
            <button
              key={o.id}
              onClick={() => setTheme(o.id)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition-all ${
                pref === o.id
                  ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-violet-500/25'
                  : 'border-violet-500/20 bg-card text-muted-foreground hover:border-primary/40 hover:text-primary'
              }`}
            >
              <o.icon className="h-4 w-4" /> {t(o.label)}
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-violet-500/10 px-4 py-3">
          <span className="flex items-center gap-2.5 text-sm font-semibold">
            <Globe className="h-4 w-4 text-primary" /> {t('Language')}
          </span>
          <LangToggle />
        </div>
      </Section>

      {/* notifications */}
      <Section icon={BellRing} title={t('Notifications')} desc={t('Choose what SkillQuest should tell you about — these really gate the notifications.')}>
        <div className="space-y-3">
          {([
            { key: 'reminders' as const, label: t('Daily learning reminders'), desc: t('A gentle nudge when your streak is at risk.') },
            { key: 'achievements' as const, label: t('Achievement unlocks'), desc: t('Celebrate the moment you earn a badge.') },
            { key: 'community' as const, label: t('Community replies'), desc: t('When someone replies to your posts.') },
            { key: 'recommendations' as const, label: t('Course recommendations'), desc: t('New paths and courses picked for you.') },
          ]).map((row) => (
            <div key={row.key} className="flex items-center justify-between rounded-xl bg-violet-500/10 px-4 py-3">
              <div>
                <p className="text-sm font-semibold">{row.label}</p>
                <p className="text-[11px] text-muted-foreground">{row.desc}</p>
              </div>
              <Toggle on={prefs[row.key]} onChange={(v) => setPrefKey(row.key, v)} label={row.label} />
            </div>
          ))}
        </div>
      </Section>

      {/* security */}
      <Section icon={KeyRound} title={t('Security')} desc={t('Password and session controls.')}>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" className="rounded-full bg-card" onClick={() => toast.info(t('Password reset is handled by your institution admin in this demo.'))}>
            <KeyRound className="mr-1.5 h-4 w-4" /> {t('Change password')}
          </Button>
          <Button variant="outline" className="rounded-full bg-card" onClick={() => toast.info(t('Demo build — connect OAuth providers in production.'))}>
            {t('Connect accounts')}
          </Button>
          <Button variant="outline" className="rounded-full bg-card text-rose-600 hover:bg-rose-500/10" onClick={logout}>
            <Trash2 className="mr-1.5 h-4 w-4" /> {t('Sign out everywhere')}
          </Button>
        </div>
      </Section>

      {/* privacy */}
      <Section icon={EyeOff} title={t('Privacy')} desc={t('Your data stays in this browser until a backend is connected.')}>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" className="rounded-full bg-card" onClick={exportData}>
            <Download className="mr-1.5 h-4 w-4" /> {t('Export my data (JSON)')}
          </Button>
          <Button
            variant="outline"
            className="rounded-full bg-card text-rose-600 hover:bg-rose-500/10"
            onClick={() => {
              if (window.confirm(t('This wipes ALL local SkillQuest data and reloads the demo world. Continue?'))) {
                Object.keys(localStorage).filter((k) => k.startsWith('asq_')).forEach((k) => localStorage.removeItem(k));
                window.location.href = '/login';
              }
            }}
          >
            <Trash2 className="mr-1.5 h-4 w-4" /> {t('Delete all local data')}
          </Button>
        </div>
      </Section>
    </div>
  );
}
