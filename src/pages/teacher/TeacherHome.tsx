import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import {
  classes,
  classMembersSvc,
  subjects,
  createDemoClass,
  materials,
  assignments,
  genQuestions,
} from '@/services/platformService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, Plus, Users, BookOpen, KeyRound, Wand2 } from 'lucide-react';

export default function TeacherHome() {
  const { user } = useAuth();
  const [className, setClassName] = useState('');
  const [classDesc, setClassDesc] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [subjectDesc, setSubjectDesc] = useState('');
  const [creating, setCreating] = useState(false);
  const [, force] = useState(0);
  const rerender = () => force((x) => x + 1);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'TEACHER' && user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;

  const myClasses = classes.byTeacher(user.id);
  const allSubjects = subjects.list();

  const createClass = () => {
    if (!className.trim() || !subjectName.trim()) return;
    let subject = allSubjects.find(
      (s) => s.name.toLowerCase() === subjectName.trim().toLowerCase()
    );
    if (!subject) {
      subject = subjects.create(subjectName.trim(), subjectDesc.trim(), '📘', user.id);
    }
    classes.create(subject.id, user.id, className.trim(), classDesc.trim());
    setClassName('');
    setClassDesc('');
    setSubjectName('');
    setSubjectDesc('');
    setCreating(false);
    rerender();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display flex items-center gap-2 text-2xl font-bold tracking-widest">
            <GraduationCap className="h-6 w-6 text-primary" />
            <span className="neon-text">TEACHER HUB</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create classes, upload materials, let AI generate questions — then watch your students
            level up.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="glass-border bg-transparent"
            onClick={() => {
              createDemoClass(user.id);
              rerender();
            }}
          >
            <Wand2 className="mr-2 h-4 w-4" /> Create demo class
          </Button>
          <Button onClick={() => setCreating(!creating)}>
            <Plus className="mr-2 h-4 w-4" /> New class
          </Button>
        </div>
      </div>

      {creating && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Create a new class</CardTitle>
            <CardDescription>
              A subject is created automatically if it doesn't exist yet.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Class name</Label>
              <Input value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g. CS 2026 · Operating Systems" />
            </div>
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Input value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="e.g. Computer Science" list="subject-list" />
              <datalist id="subject-list">
                {allSubjects.map((s) => <option key={s.id} value={s.name} />)}
              </datalist>
            </div>
            <div className="space-y-1.5">
              <Label>Class description (optional)</Label>
              <Input value={classDesc} onChange={(e) => setClassDesc(e.target.value)} placeholder="What is this class about?" />
            </div>
            <div className="space-y-1.5">
              <Label>New subject description (if subject is new)</Label>
              <Textarea rows={1} value={subjectDesc} onChange={(e) => setSubjectDesc(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Button onClick={createClass} disabled={!className.trim() || !subjectName.trim()}>
                Create class
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {myClasses.map((c) => {
          const subject = allSubjects.find((s) => s.id === c.subjectId);
          const mats = materials.byClass(c.id);
          const pending = genQuestions
            .byClass(c.id)
            .filter((q) => q.status === 'PENDING').length;
          const assignCount = assignments.byClass(c.id).length;
          const studentCount = classMembersSvc.studentsOf(c.id).length;
          return (
            <Link key={c.id} to={`/teacher/class/${c.id}`}>
              <Card className="h-full transition-all hover:shadow-neon">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{c.name}</CardTitle>
                    <span className="text-2xl">{subject?.icon ?? '📘'}</span>
                  </div>
                  <CardDescription>{c.description || subject?.name}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary" className="gap-1">
                      <Users className="h-3 w-3" /> {studentCount} students
                    </Badge>
                    <Badge variant="secondary" className="gap-1">
                      <BookOpen className="h-3 w-3" /> {mats.length} materials
                    </Badge>
                    <Badge variant="secondary">{assignCount} assignments</Badge>
                    {pending > 0 && (
                      <Badge className="bg-amber-500/80 text-black">
                        {pending} AI questions to review
                      </Badge>
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-2 rounded-lg glass-border bg-black/20 px-3 py-2">
                    <KeyRound className="h-4 w-4 text-primary" />
                    <span className="text-xs text-muted-foreground">Join code:</span>
                    <span className="font-display text-sm font-bold tracking-widest neon-text-cyan">
                      {c.joinCode}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
        {myClasses.length === 0 && (
          <div className="col-span-2 py-16 text-center">
            <p className="text-muted-foreground">
              No classes yet — create one, or click <strong>Create demo class</strong> to explore
              with a pre-loaded AI-analyzed Operating Systems chapter.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
