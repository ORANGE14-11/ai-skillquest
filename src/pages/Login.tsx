import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { resetDemoWorld } from '@/data/seed';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BrainCircuit, RotateCcw } from 'lucide-react';
import { useT } from '@/i18n';

export default function Login() {
  const { login, authMode } = useAuth();
  const t = useT();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const err = await login(email, password);
    setSubmitting(false);
    if (err) setError(err);
    else navigate('/dashboard');
  };

  const onResetDemo = () => {
    if (!window.confirm('This wipes all local data on this browser and loads the fresh demo world (23 users, 4 classes, assignments…). Continue?')) return;
    resetDemoWorld();
    window.location.reload();
  };

  return (
    <div className="flex min-h-screen">
      {/* artwork panel — desktop only */}
      <aside className="relative hidden w-[42%] overflow-hidden lg:block">
        <img
          src="./art/android.png"
          alt="Android assistant — the SkillQuest AI tutor"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-10">
          <p className="font-display text-xs tracking-[0.3em] text-primary">AI SKILLQUEST</p>
          <h2 className="font-display mt-3 text-3xl font-black tracking-wider neon-text">
            {t('THE SYSTEM')}
            <br />
            {t('IS WATCHING')}
          </h2>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            {t('Sign in to continue your leveling journey — adaptive quests, dialogue interviews and a personalized growth plan across six AI competency stats.')}
          </p>
        </div>
      </aside>

      {/* form column */}
      <div className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center">
            <BrainCircuit className="h-10 w-10 text-primary" />
            <h1 className="mt-4 text-2xl font-bold">{t('Welcome back')}</h1>
          </div>
          <Card className="glass mt-8 w-full shadow-neon">
            <CardHeader>
              <CardTitle>{t('Sign in')}</CardTitle>
              <CardDescription>{t('Continue your AI competency journey.')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">{t('Email')}</Label>
                  <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">{t('Password')}</Label>
                  <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-muted-foreground" data-testid="auth-mode">
                  {authMode === 'CONNECTING' ? 'Checking secure server session…' : 'Server login uses Spring Boot, JWT and BCrypt. If it is offline, existing demo accounts use clearly labeled local mode.'}
                </p>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Signing in…' : t('Sign in')}</Button>
              </form>
              <p className="mt-4 text-center text-sm text-muted-foreground">
                {t('No account? ')}<Link to="/register" className="text-primary hover:underline">{t('Register')}</Link>
              </p>
            </CardContent>
          </Card>
          <Card className="mt-4 w-full border-primary/30 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{t('Demo accounts')}</CardTitle>
              <CardDescription>{t('Pre-loaded data · password for all: ')}<span className="font-mono text-foreground">demo123</span></CardDescription>
            </CardHeader>
            <CardContent className="space-y-1.5 text-sm">
              <button
                type="button"
                onClick={() => { setEmail('teacher@skillquest.dev'); setPassword('demo123'); }}
                className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-primary/10"
              >
                <span className="text-primary">👨‍🏫 Teacher</span> — <span className="font-mono text-xs">teacher@skillquest.dev</span>
              </button>
              <button
                type="button"
                onClick={() => { setEmail('nur.mita@skillquest.dev'); setPassword('demo123'); }}
                className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-primary/10"
              >
                <span className="text-accent">🎓 Student (NUR MITA)</span> — <span className="font-mono text-xs">nur.mita@skillquest.dev</span>
              </button>
              <button
                type="button"
                onClick={() => { setEmail('student.two@skillquest.dev'); setPassword('demo123'); }}
                className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-primary/10"
              >
                <span className="text-accent">🎓 Student (DEMO STUDENT TWO)</span> — <span className="font-mono text-xs">student.two@skillquest.dev</span>
              </button>
              <button
                type="button"
                onClick={() => { setEmail('student.three@skillquest.dev'); setPassword('demo123'); }}
                className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-primary/10"
              >
                <span className="text-accent">🎓 Student (DEMO STUDENT THREE)</span> — <span className="font-mono text-xs">student.three@skillquest.dev</span>
              </button>
              <p className="pt-1 text-xs text-muted-foreground">
                More teachers: <span className="font-mono">wang.fang@</span>, <span className="font-mono">omar.hassan@</span>, <span className="font-mono">zhang.min@</span>, <span className="font-mono">sarah.johnson@</span>, <span className="font-mono">kim.junho@</span>, <span className="font-mono">amal.ibrahim@</span> — all @skillquest.dev. 44 students across 12 classes, same password.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2 w-full glass-border"
                onClick={onResetDemo}
              >
                <RotateCcw className="mr-2 h-4 w-4" /> {t('Load fresh demo data (reset everything)')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
