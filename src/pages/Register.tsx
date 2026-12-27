import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BrainCircuit } from 'lucide-react';
import { useT } from '@/i18n';

export default function Register() {
  const { register, authMode } = useAuth();
  const navigate = useNavigate();
  const t = useT();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [goal, setGoal] = useState('');
  const [role, setRole] = useState<'LEARNER' | 'TEACHER'>('LEARNER');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const err = await register(name, email, password, goal, role);
    setSubmitting(false);
    if (err) setError(err);
    else navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen">
      {/* form column */}
      <div className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center">
            <BrainCircuit className="h-10 w-10 text-primary" />
            <h1 className="mt-4 text-2xl font-bold">{t('Create your account')}</h1>
          </div>
          <Card className="glass mt-8 w-full shadow-neon">
            <CardHeader>
              <CardTitle>{t('Register')}</CardTitle>
              <CardDescription>{t('Tell us your goal so questions can be contextualized.')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">{t('Full name')}</Label>
                  <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">{t('Email')}</Label>
                  <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">{t('Password (min 8 chars)')}</Label>
                  <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>{t('I am a…')}</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('LEARNER')}
                      className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                        role === 'LEARNER'
                          ? 'border-primary bg-primary/15 neon-text shadow-neon-sm'
                          : 'border-border text-muted-foreground hover:border-primary/50'
                      }`}
                    >
                      {t('🎓 Student')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('TEACHER')}
                      className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                        role === 'TEACHER'
                          ? 'border-primary bg-primary/15 neon-text shadow-neon-sm'
                          : 'border-border text-muted-foreground hover:border-primary/50'
                      }`}
                    >
                      {t('👩‍🏫 Teacher')}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="goal">{t('Learning / career goal')}</Label>
                  <Textarea
                    id="goal"
                    placeholder="e.g. I want to use AI effectively in my marketing job and prepare for an AI-related role."
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                  />
                </div>
                <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-muted-foreground" data-testid="auth-mode">
                  {authMode === 'CONNECTING' ? 'Checking secure server session…' : 'Registration uses the secure server when available; otherwise it is stored only in this browser as an offline demo account.'}
                </p>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Creating account…' : t('Create account')}</Button>
              </form>
              <p className="mt-4 text-center text-sm text-muted-foreground">
                {t('Have an account? ')}<Link to="/login" className="text-primary hover:underline">{t('Sign in')}</Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* artwork panel — desktop only */}
      <aside className="relative hidden w-[42%] overflow-hidden lg:block">
        <img
          src="./art/robot-artist.png"
          alt="Robot artist designing a personalized learning quest"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-10">
          <p className="font-display text-xs tracking-[0.3em] text-primary">NEW HUNTER DETECTED</p>
          <h2 className="font-display mt-3 text-3xl font-black tracking-wider neon-text">
            {t('YOUR QUEST')}
            <br />
            {t('AWAITS')}
          </h2>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            {t('Create your profile, tell the System your goal, and receive your first adaptive assessment across six AI competency dimensions.')}
          </p>
        </div>
      </aside>
    </div>
  );
}
