import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import {
  Bell, BookOpen, Bot, BrainCircuit, Code2, Crosshair, FlaskConical, GraduationCap,
  Hammer, Home, LayoutDashboard, Library, LineChart, LogOut, Menu, Moon, Route,
  Search, Settings, ShieldCheck, Sun, Trophy, Users,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import LangToggle from '@/components/LangToggle';
import { useT } from '@/i18n';
import { notificationsFor, markAllRead } from '@/services/gamificationService';
import { applyTheme, effectiveIsDark, getThemePref, type ThemePref } from '@/lib/theme';

// ── theme toggle (persisted like the language toggle) ────────────────────────
// theme state shared with Settings via src/lib/theme.ts
function useTheme() {
  const [pref, setPref] = useState<ThemePref>(() => getThemePref());
  const [dark, setDark] = useState(() => effectiveIsDark(getThemePref()));
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setDark(effectiveIsDark(getThemePref()));
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const set = (p: ThemePref) => {
    setPref(p);
    applyTheme(p);
    setDark(effectiveIsDark(p));
  };
  return {
    dark,
    pref,
    setPref: set,
    toggle: () => set(effectiveIsDark(getThemePref()) ? 'light' : 'dark'),
  };
}

// ── public top header ────────────────────────────────────────────────────────
function PublicHeader() {
  const t = useT();
  const { dark, toggle } = useTheme();
  return (
    <header className="sticky top-0 z-40">
      <div className="glass-strong border-x-0 border-t-0">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#5425E8] to-[#8B5CF6] text-white shadow-lg shadow-violet-300/40">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight">
              AI <span className="gradient-text">SkillQuest</span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={toggle}
              title={dark ? t('Light mode') : t('Dark mode')}
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-violet-500/10 hover:text-primary"
            >
              {dark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>
            <LangToggle />
            <Button size="sm" className="rounded-full px-5" asChild>
              <Link to="/login">{t('Sign in')}</Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

// ── authed sidebar shell ─────────────────────────────────────────────────────
interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

function group(title: string, items: NavItem[]) {
  return { title, items };
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const t = useT();
  const { dark, toggle } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMobileOpen(false));
    return () => cancelAnimationFrame(frame);
  }, [location.pathname]);

  if (!user) {
    return (
      <div className="min-h-screen">
        <PublicHeader />
        <main>
          <Outlet />
        </main>
      </div>
    );
  }

  const groups = [
    group(t('Overview'), [
      { to: '/dashboard', label: t('Home'), icon: Home, end: true },
      { to: '/progress', label: t('My Progress'), icon: LineChart },
    ]),
    group(t('Learn'), [
      { to: '/paths', label: t('Learning Paths'), icon: Route },
      { to: '/lab', label: t('Practice Lab'), icon: FlaskConical },
      { to: '/assessment/start', label: t('Practice'), icon: Code2 },
      { to: '/projects', label: t('Projects'), icon: Hammer },
      { to: '/tutor', label: t('AI Tutor'), icon: Bot },
      { to: '/tools', label: t('AI Tools'), icon: BrainCircuit },
    ]),
    group(t('Community'), [
      { to: '/community', label: t('Community'), icon: Users },
      { to: '/leaderboard', label: t('Leaderboard'), icon: LayoutDashboard },
      { to: '/achievements', label: t('Achievements'), icon: Trophy },
    ]),
    group(t('School'), [
      ...(user.role === 'TEACHER'
        ? [
            { to: '/teacher', label: t('Teaching'), icon: GraduationCap },
            { to: '/teacher/courses', label: t('My Courses'), icon: Library },
            { to: '/admin/questions', label: t('Question Bank'), icon: ShieldCheck },
          ]
        : [
            { to: '/classes', label: t('My Classes'), icon: BookOpen },
            { to: '/mistakes', label: t('Mistakes'), icon: Crosshair },
          ]),
    ]),
  ];

  const notifications = notificationsFor(user.id);
  const unread = notifications.filter((n) => !n.read).length;

  const Sidebar = (
    <aside className="flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar/95 backdrop-blur">
      <Link to="/dashboard" className="flex h-16 items-center gap-2.5 border-b px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#5425E8] to-[#8B5CF6] text-white shadow-lg shadow-violet-300/40">
          <GraduationCap className="h-5 w-5" />
        </span>
        <span className="font-display text-lg font-extrabold tracking-tight">
          AI <span className="gradient-text">SkillQuest</span>
        </span>
      </Link>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground/70">
              {g.title}
            </p>
            <div className="space-y-0.5">
              {g.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#5425E8] to-[#7655FF] text-white shadow-md shadow-violet-300/40'
                        : 'text-muted-foreground hover:bg-violet-500/10 hover:text-primary'
                    }`
                  }
                >
                  <item.icon className="h-4.5 w-4.5" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t p-3">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
              isActive ? 'bg-violet-500/10 text-primary' : 'text-muted-foreground hover:bg-violet-500/10 hover:text-primary'
            }`
          }
        >
          <Settings className="h-4.5 w-4.5" /> {t('Settings')}
        </NavLink>
        <button
          onClick={() => { logout(); navigate('/'); }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground transition-all hover:bg-rose-500/10 hover:text-rose-600"
        >
          <LogOut className="h-4.5 w-4.5" /> {t('Sign out')}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen">
      {/* desktop sidebar */}
      <div className="sticky top-0 hidden h-screen lg:block">{Sidebar}</div>

      {/* mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full shadow-2xl">{Sidebar}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* top bar */}
        <header className="glass-strong sticky top-0 z-30 border-x-0 border-t-0">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-violet-500/10 hover:text-primary lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="relative hidden max-w-md flex-1 sm:block">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                placeholder={t('Search courses, skills, or topics…')}
                className="h-10 w-full rounded-full border border-violet-500/20 bg-card/80 pl-10 pr-4 text-sm outline-none transition-all placeholder:text-muted-foreground/70 focus:border-primary/40 focus:ring-4 focus:ring-violet-500/20"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') navigate(`/paths?q=${encodeURIComponent((e.target as HTMLInputElement).value)}`);
                }}
              />
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <button
                onClick={toggle}
                title={dark ? t('Light mode') : t('Dark mode')}
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-violet-500/10 hover:text-primary"
              >
                {dark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
              </button>
              <LangToggle />
              <DropdownMenu onOpenChange={(open) => open && markAllRead(user.id)}>
                <DropdownMenuTrigger asChild>
                  <button className="relative flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-violet-500/10 hover:text-primary" aria-label="Notifications">
                    <Bell className="h-4.5 w-4.5" />
                    {unread > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500/100 px-1 text-[9px] font-bold text-white">
                        {unread}
                      </span>
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  {notifications.length === 0 ? (
                    <DropdownMenuItem disabled>{t('No notifications yet — keep learning!')}</DropdownMenuItem>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <DropdownMenuItem key={n.id} className="flex-col items-start gap-0.5 whitespace-normal">
                        <span className="text-xs font-bold text-primary">
                          {n.kind === 'ACHIEVEMENT' ? t('Achievement') : n.kind === 'REMINDER' ? t('Reminder') : n.kind === 'COMMUNITY' ? t('Community') : t('Recommendation')}
                        </span>
                        <span className="text-xs text-muted-foreground">{n.text}</span>
                      </DropdownMenuItem>
                    ))
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <Link to="/profile" className="ml-1 flex items-center gap-2" title={t('My profile')}>
                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-500/20 to-sky-500/20 ring-2 ring-white shadow">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="font-display text-xs font-extrabold text-primary">
                      {user.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </span>
              </Link>
            </div>
          </div>
        </header>
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
