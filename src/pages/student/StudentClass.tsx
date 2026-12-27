import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { hasServerSession } from '@/services/apiClient';
import { listServerAssignments } from '@/services/serverSync';
import { Link } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import {
  assignments,
  classMembersSvc,
  classes,
  materials,
  mastery,
  submissions,
} from '@/services/platformService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, ClipboardList, FileText, Trophy, Bot } from 'lucide-react';

function masteryColor(m: number): string {
  if (m >= 80) return 'hsl(150 80% 45%)';
  if (m >= 60) return 'hsl(70 80% 45%)';
  if (m >= 40) return 'hsl(35 90% 50%)';
  return 'hsl(0 80% 55%)';
}

export default function StudentClass() {
  const { id } = useParams();
  const { user } = useAuth();
  const [, refresh] = useState(0);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    if (!id || !hasServerSession()) return;
    let active = true;
    listServerAssignments(id).then((remote) => {
      if (!active) return;
      const local = assignments.list();
      const mapped = remote.map((assignment) => ({
        id: String(assignment.id), classId: assignment.classId, title: assignment.title,
        description: assignment.description, questionIds: assignment.questionIds,
        deadline: assignment.deadline, timeLimitMin: assignment.timeLimitMin, createdAt: assignment.createdAt,
      }));
      const withoutRemote = local.filter((assignment) => !mapped.some((item) => item.id === assignment.id));
      assignments.save([...withoutRemote, ...mapped]);
      refresh((value) => value + 1);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [id, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return <Navigate to="/login" replace />;

  const classroom = classes.list().find((c) => c.id === id);
  if (!classroom || !classMembersSvc.isMember(classroom.id, user.id))
    return <Navigate to="/classes" replace />;

  const mats = materials.byClass(classroom.id);
  const asgs = assignments.byClass(classroom.id);
  const mast = mastery.forStudent(user.id, classroom.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link to="/classes" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> My classes
      </Link>
      <h1 className="font-display mt-4 text-2xl font-bold tracking-widest neon-text">
        {classroom.name.toUpperCase()}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">{classroom.description}</p>

      <Tabs defaultValue="assignments" className="mt-8">
        <TabsList className="glass">
          <TabsTrigger value="assignments" className="gap-1.5">
            <ClipboardList className="h-4 w-4" /> Assignments
          </TabsTrigger>
          <TabsTrigger value="materials" className="gap-1.5">
            <FileText className="h-4 w-4" /> Materials
          </TabsTrigger>
          <TabsTrigger value="mastery" className="gap-1.5">
            <Trophy className="h-4 w-4" /> My Mastery
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assignments" className="space-y-4">
          {asgs.map((a) => {
            const sub = submissions.myForAssignment(a.id, user.id);
            const dueSoon = new Date(a.deadline).getTime() - now < 2 * 864e5;
            return (
              <Card key={a.id}>
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-base">{a.title}</CardTitle>
                    {sub ? (
                      <Badge className="bg-green-600/80">Completed · {sub.score}/100</Badge>
                    ) : dueSoon ? (
                      <Badge className="bg-amber-500/80 text-black">Due soon</Badge>
                    ) : (
                      <Badge variant="secondary">Open</Badge>
                    )}
                  </div>
                  <CardDescription>
                    {a.description || `${a.questionIds.length} questions`} · Due {a.deadline} ·{' '}
                    {a.timeLimitMin} min
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!sub && (
                    <Button asChild>
                      <Link to={`/quiz/${a.id}`}>Start assignment</Link>
                    </Button>
                  )}
                  {sub && <Progress value={sub.score} className="mt-1 h-2" />}
                </CardContent>
              </Card>
            );
          })}
          {asgs.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No assignments yet — your teacher is preparing them.
            </p>
          )}
        </TabsContent>

        <TabsContent value="materials" className="space-y-4">
          {mats.map((m) => (
            <Card key={m.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">{m.title}</CardTitle>
                  <Button size="sm" variant="outline" className="glass-border bg-transparent" asChild>
                    <Link to={`/tutor?class=${classroom.id}`}>
                      <Bot className="mr-1.5 h-3.5 w-3.5" /> Ask AI about this
                    </Link>
                  </Button>
                </div>
                <CardDescription>{m.fileName}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="mb-2 text-xs font-medium tracking-wider text-muted-foreground">TOPICS</p>
                <div className="flex flex-wrap gap-1.5">
                  {m.topics.map((t) => (
                    <Badge key={t} variant="secondary" className="neon-text-cyan">
                      {t}
                    </Badge>
                  ))}
                </div>
                <div className="mt-4 max-h-64 overflow-y-auto rounded-lg glass-border bg-black/30 p-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {m.content}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
          {mats.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">No materials uploaded yet.</p>
          )}
        </TabsContent>

        <TabsContent value="mastery" className="space-y-3">
          {mast.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Take an assignment to build your mastery map.
            </p>
          )}
          {mast
            .sort((a, b) => a.mastery - b.mastery)
            .map((m) => (
              <Card key={m.topic}>
                <CardContent className="flex items-center gap-4 pt-6">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: masteryColor(m.mastery), boxShadow: `0 0 10px ${masteryColor(m.mastery)}` }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{m.topic}</span>
                      <span className="text-muted-foreground">
                        {m.mastery}% · {m.correct}/{m.attempts} correct
                      </span>
                    </div>
                    <Progress value={m.mastery} className="mt-2 h-2" />
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {m.mastery >= 80 ? 'Mastered' : m.mastery >= 60 ? 'Improving' : m.mastery >= 40 ? 'Needs practice' : 'Weak'}
                  </Badge>
                </CardContent>
              </Card>
            ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
