import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import {
  classMembersSvc,
  classes,
  materials,
  studentClasses,
} from '@/services/platformService';
import { store } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, KeyRound, Compass } from 'lucide-react';

export default function StudentClasses() {
  const { user } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);
  const [, force] = useState(0);

  if (!user) return <Navigate to="/login" replace />;

  const mine = studentClasses(user.id);

  const join = () => {
    const cls = classes.findByCode(code);
    if (!cls) {
      setError('No class found with that join code.');
      return;
    }
    const err = classMembersSvc.join(cls.id, user.id);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setJoined(true);
    setCode('');
    force((x) => x + 1);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display flex items-center gap-2 text-2xl font-bold tracking-widest">
        <Compass className="h-6 w-6 text-primary" />
        <span className="neon-text">MY CLASSES</span>
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Join a class with the code your teacher shared, then study materials, take assignments,
        and level up your mastery.
      </p>

      <Card className="mt-6">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="h-4 w-4 text-primary" /> Join a class
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="JOIN CODE (e.g. K7Q2XM)"
              className="font-display tracking-widest uppercase"
              maxLength={8}
            />
            <Button onClick={join} disabled={code.trim().length < 4}>
              Join
            </Button>
          </div>
          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
          {joined && <p className="mt-2 text-sm text-green-400">Joined! Your class appears below.</p>}
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {mine.map((c) => {
          const teacher = store.listUsers().find((u) => u.id === c.teacherId);
          const mats = materials.byClass(c.id);
          return (
            <Link key={c.id} to={`/classes/${c.id}`}>
              <Card className="h-full transition-all hover:shadow-neon">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{c.name}</CardTitle>
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                  <CardDescription>
                    {c.description} · Teacher: {teacher?.name ?? 'Unknown'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Badge variant="secondary">{mats.length} materials</Badge>
                </CardContent>
              </Card>
            </Link>
          );
        })}
        {mine.length === 0 && (
          <div className="col-span-2 py-14 text-center text-sm text-muted-foreground">
            You haven't joined any classes yet. Ask your teacher for a join code.
          </div>
        )}
      </div>
    </div>
  );
}
