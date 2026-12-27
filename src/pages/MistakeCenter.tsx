import { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { mistakes, materials, evaluateAchievements } from '@/services/platformService';
import { tutorReply } from '@/services/contentAI';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Crosshair, CheckCircle2, Lightbulb } from 'lucide-react';

function strengthColor(count: number): { label: string; cls: string } {
  if (count >= 4) return { label: '🔴 Weak', cls: 'border-red-500/40' };
  if (count >= 2) return { label: '🟠 Needs practice', cls: 'border-amber-500/40' };
  return { label: '🟡 Improving', cls: 'border-yellow-500/30' };
}

export default function MistakeCenter() {
  const { user } = useAuth();
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [aiHelp, setAiHelp] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [, force] = useState(0);

  const mine = useMemo(() => (user ? mistakes.byStudent(user.id) : []), [user]);

  if (!user) return <Navigate to="/login" replace />;

  const grouped = new Map<string, typeof mine>();
  for (const m of mine) {
    const arr = grouped.get(m.topic) ?? [];
    arr.push(m);
    grouped.set(m.topic, arr);
  }
  const sorted = [...grouped.entries()].sort((a, b) => b[1].length - a[1].length);

  const askAI = (topic: string) => {
    const items = grouped.get(topic)!;
    const sample = items[0];
    const q = `My common mistake on ${topic}: "${sample.questionText}" I answered "${sample.studentAnswer}" but the correct answer is "${sample.correctAnswer}". Explain what I'm confusing, in simple terms.`;
    const mats = materials.byClass(sample.classId);
    const reply = tutorReply('EXPLAIN', q, { materials: mats, userName: user.name });
    setAiHelp({ ...aiHelp, [topic]: reply.text });
  };

  const resolve = (id: string, topic: string) => {
    mistakes.resolve(id);
    evaluateAchievements(user.id);
    setToast(topic);
    setTimeout(() => setToast(null), 2000);
    force((x) => x + 1);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display flex items-center gap-2 text-2xl font-bold tracking-widest">
        <Crosshair className="h-6 w-6 text-primary" />
        <span className="neon-text">MISTAKE CENTER</span>
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Mistakes are grouped by topic. Understand → practice → retest → mastery.
      </p>

      {toast && (
        <p className="mt-4 rounded-lg border border-green-500/40 bg-green-500/10 px-4 py-2 text-sm text-green-400">
          ⚔️ Mistake slain! Achievement progress updated.
        </p>
      )}

      <div className="mt-8 space-y-4">
        {sorted.map(([topic, items]) => {
          const unresolved = items.filter((m) => !m.resolved);
          const open = openTopic === topic;
          const sc = strengthColor(unresolved.length);
          return (
            <Card key={topic} className={sc.cls}>
              <CardHeader
                className="cursor-pointer"
                onClick={() => setOpenTopic(open ? null : topic)}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-base">{topic}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {unresolved.length} unresolved / {items.length} total
                    </Badge>
                    <Badge variant="outline">{sc.label}</Badge>
                  </div>
                </div>
                <CardDescription>
                  {unresolved.length > 0
                    ? 'Click to review your mistakes and get AI help.'
                    : 'All mistakes here are resolved. 🎉'}
                </CardDescription>
              </CardHeader>
              {open && (
                <CardContent className="space-y-3">
                  {items.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-lg p-4 ${
                        m.resolved
                          ? 'bg-green-500/5 opacity-60'
                          : 'glass-border bg-black/25'
                      }`}
                    >
                      <p className="text-sm font-medium">{m.questionText}</p>
                      <div className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
                        <p className="text-red-400">Your answer: {m.studentAnswer}</p>
                        <p className="text-green-400">Correct: {m.correctAnswer}</p>
                      </div>
                      <p className="mt-2 text-xs italic text-muted-foreground">{m.explanation}</p>
                      {!m.resolved && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="mt-3 border-green-500/40 bg-transparent text-green-400 hover:bg-green-500/10"
                          onClick={() => resolve(m.id, topic)}
                        >
                          <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> I understand now
                        </Button>
                      )}
                    </div>
                  ))}

                  {unresolved.length > 0 && !aiHelp[topic] && (
                    <Button
                      variant="outline"
                      className="glass-border w-full bg-transparent"
                      onClick={() => askAI(topic)}
                    >
                      <Lightbulb className="mr-2 h-4 w-4" /> Ask AI to explain my confusion
                    </Button>
                  )}
                  {aiHelp[topic] && (
                    <div className="rounded-lg glass-border bg-primary/5 p-4">
                      <p className="mb-1 text-xs font-medium tracking-wider text-primary">AI TUTOR</p>
                      <p className="whitespace-pre-wrap text-sm">{aiHelp[topic]}</p>
                    </div>
                  )}
                  {unresolved.length > 0 && (
                    <p className="text-center text-xs text-muted-foreground">
                      Next step: retake a quiz on {topic} from your{' '}
                      <Link to="/classes" className="text-primary hover:underline">class assignments</Link>.
                    </p>
                  )}
                </CardContent>
              )}
            </Card>
          );
        })}
        {sorted.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-muted-foreground">No mistakes recorded — take a class quiz first.</p>
            <Button className="mt-4" asChild>
              <Link to="/classes">Go to my classes</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
