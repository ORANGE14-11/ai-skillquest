import { useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import {
  assignments,
  classMembersSvc,
  classes,
  genQuestions,
  materials,
  mastery,
  submissions,
} from '@/services/platformService';
import { extractTopics, generateQuestionsFromMaterial, topicTerms } from '@/services/contentAI';
import { extractTextFromFile } from '@/lib/fileText';
import { createServerAssignment } from '@/services/serverSync';
import { hasServerSession } from '@/services/apiClient';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import {
  ArrowLeft, Upload, FileText, Sparkles, Check, X, ClipboardList, Users, KeyRound,
} from 'lucide-react';
import type { GeneratedQuestion } from '@/types';

const QTYPE: Record<GeneratedQuestion['type'], string> = {
  SINGLE_CHOICE: 'Multiple choice',
  TRUE_FALSE: 'True / False',
  SHORT_ANSWER: 'Short answer',
};

function masteryColor(m: number): string {
  if (m >= 80) return 'hsl(150 80% 45%)';
  if (m >= 60) return 'hsl(70 80% 45%)';
  if (m >= 40) return 'hsl(35 90% 50%)';
  return 'hsl(0 80% 55%)';
}

export default function ClassManage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [, force] = useState(0);
  const rerender = () => force((x) => x + 1);
  const fileRef = useRef<HTMLInputElement>(null);

  const [matTitle, setMatTitle] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [genCount, setGenCount] = useState(10);
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDesc, setAsgDesc] = useState('');
  const [asgDeadline, setAsgDeadline] = useState('');
  const [asgLimit, setAsgLimit] = useState(15);

  if (!user) return <Navigate to="/login" replace />;
  const classroom = classes.list().find((c) => c.id === id);
  if (!classroom || classroom.teacherId !== user.id) return <Navigate to="/teacher" replace />;

  const mats = materials.byClass(classroom.id);
  const qs = genQuestions.byClass(classroom.id);
  const pending = qs.filter((q) => q.status === 'PENDING');
  const accepted = qs.filter((q) => q.status === 'ACCEPTED');
  const asgs = assignments.byClass(classroom.id);
  const students = classMembersSvc.studentsOf(classroom.id);

  const uploadFile = async (file: File) => {
    try {
      const content = await extractTextFromFile(file);
      materials.create(
        classroom.id,
        classroom.subjectId,
        matTitle.trim() || file.name.replace(/\.[^.]+$/, ''),
        file.name,
        file.type || 'application/octet-stream',
        content
      );
      setMatTitle('');
      rerender();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Could not read that file.');
    }
  };

  const pasteMaterial = () => {
    if (!pasteText.trim()) return;
    materials.create(
      classroom.id,
      classroom.subjectId,
      matTitle.trim() || 'Pasted study notes',
      'pasted-notes.txt',
      'text/plain',
      pasteText
    );
    setPasteText('');
    setMatTitle('');
    rerender();
  };

  const generate = (materialId: string) => {
    const m = mats.find((x) => x.id === materialId);
    if (!m) return;
    const topics = m.topics.length > 0 ? m.topics : extractTopics(m.content, 6);
    const generated = generateQuestionsFromMaterial(m, genCount, topics);
    genQuestions.save([...genQuestions.list(), ...generated]);
    rerender();
  };

  const setStatus = (q: GeneratedQuestion, status: GeneratedQuestion['status']) =>
    genQuestions.save(genQuestions.list().map((x) => (x.id === q.id ? { ...x, status } : x)));

  const createAssignment = async () => {
    if (!asgTitle.trim() || accepted.length === 0) return;
    const pick = accepted.slice(0, Math.min(accepted.length, 20));
    const deadline = asgDeadline
      ? new Date(`${asgDeadline}T23:59:59Z`).toISOString()
      : new Date(new Date().getTime() + 7 * 864e5).toISOString();
    const input = {
      classId: classroom.id,
      title: asgTitle.trim(),
      description: asgDesc.trim(),
      questionIds: pick.map((q) => q.id),
      deadline,
      timeLimitMin: asgLimit,
    };
    if (hasServerSession()) {
      try {
        const saved = await createServerAssignment(input);
        assignments.save([...assignments.list(), {
          id: String(saved.id), classId: saved.classId, title: saved.title,
          description: saved.description, questionIds: saved.questionIds,
          deadline: saved.deadline, timeLimitMin: saved.timeLimitMin, createdAt: saved.createdAt,
        }]);
        toast.success('Assignment saved to MySQL.');
      } catch (error) {
        assignments.create(classroom.id, input.title, input.description, input.questionIds, deadline, asgLimit);
        toast.warning(`Server save failed; assignment preserved locally. ${error instanceof Error ? error.message : ''}`);
      }
    } else {
      assignments.create(classroom.id, input.title, input.description, input.questionIds, deadline, asgLimit);
      toast.success('Assignment saved in offline browser mode.');
    }
    setAsgTitle('');
    setAsgDesc('');
    rerender();
  };

  // heatmap data: students × union of topics
  const topics = [...new Set(accepted.map((q) => q.topic))];
  const heatmap = students.map((s) => {
    const row: { name: string; cells: { topic: string; m: number | null }[] } = {
      name: s.name,
      cells: topics.map((t) => {
        const rec = mastery
          .forStudent(s.id, classroom.id)
          .find((m) => m.topic === t);
        return { topic: t, m: rec ? rec.mastery : null };
      }),
    };
    return row;
  });
  const classAverage =
    asgs.length === 0
      ? null
      : Math.round(
          asgs
            .map((a) => {
              const subs = submissions.byAssignment(a.id);
              return subs.length === 0
                ? null
                : subs.reduce((s, x) => s + x.score, 0) / subs.length;
            })
            .filter((x): x is number => x !== null)
            .reduce((s, x, _, arr) => s + x / arr.length, 0)
        );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/teacher" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to Teacher Hub
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-widest neon-text">
            {classroom.name.toUpperCase()}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{classroom.description}</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg glass-border bg-black/20 px-3 py-2">
          <KeyRound className="h-4 w-4 text-primary" />
          <span className="text-xs text-muted-foreground">Join code</span>
          <span className="font-display font-bold tracking-widest neon-text-cyan">{classroom.joinCode}</span>
        </div>
      </div>

      <Tabs defaultValue="materials" className="mt-8">
        <TabsList className="glass">
          <TabsTrigger value="materials" className="gap-1.5">
            <FileText className="h-4 w-4" /> Materials
          </TabsTrigger>
          <TabsTrigger value="questions" className="gap-1.5">
            <Sparkles className="h-4 w-4" /> AI Questions
            {pending.length > 0 && (
              <Badge className="ml-1 bg-amber-500/80 px-1.5 text-black">{pending.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="assignments" className="gap-1.5">
            <ClipboardList className="h-4 w-4" /> Assignments
          </TabsTrigger>
          <TabsTrigger value="students" className="gap-1.5">
            <Users className="h-4 w-4" /> Students
          </TabsTrigger>
        </TabsList>

        {/* ── materials ── */}
        <TabsContent value="materials" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload learning material</CardTitle>
              <CardDescription>
                AI extracts text and topics automatically from PDF, DOCX, PPTX, TXT and MD files
                right in the browser — or paste text below.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Material title (optional)</Label>
                  <Input value={matTitle} onChange={(e) => setMatTitle(e.target.value)} placeholder="e.g. Chapter 3 — Processes" />
                </div>
                <div className="flex items-end">
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".txt,.md,.pdf,.docx,.pptx"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadFile(f);
                      e.target.value = '';
                    }}
                  />
                  <Button variant="outline" className="glass-border w-full bg-transparent" onClick={() => fileRef.current?.click()}>
                    <Upload className="mr-2 h-4 w-4" /> Choose file…
                  </Button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>…or paste text content</Label>
                <Textarea rows={4} value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder="Paste chapter text, lecture notes…" />
              </div>
              <Button onClick={pasteMaterial} disabled={!pasteText.trim()}>
                <Sparkles className="mr-2 h-4 w-4" /> Add material & analyze with AI
              </Button>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {mats.map((m) => (
              <Card key={m.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{m.title}</CardTitle>
                    <Badge variant="secondary">{m.fileName.slice(-3).toUpperCase()}</Badge>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {m.content.replace(/\[Binary file uploaded:[^\]]*\]/, '(binary file — content stored server-side)').slice(0, 140)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="mb-1.5 text-xs font-medium tracking-wider text-muted-foreground">
                      AI KNOWLEDGE MAP
                    </p>
                    <div className="space-y-1.5">
                      {m.topics.map((t) => (
                        <div key={t} className="rounded-md glass-border bg-black/20 px-2.5 py-1.5">
                          <p className="text-xs font-medium neon-text-cyan">{t}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {topicTerms(m.content, t).join(' · ')}
                          </p>
                        </div>
                      ))}
                      {m.topics.length === 0 && (
                        <p className="text-xs text-muted-foreground">No topics extracted yet.</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select value={String(genCount)} onValueChange={(v) => setGenCount(Number(v))}>
                      <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {[5, 10, 15, 20].map((n) => <SelectItem key={n} value={String(n)}>{n} questions</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Button size="sm" onClick={() => generate(m.id)} disabled={m.content.trim().length < 80}>
                      <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Generate quiz
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ── AI question review ── */}
        <TabsContent value="questions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI-generated questions</CardTitle>
              <CardDescription>
                Never published automatically — review, accept or reject each one. Accepted
                questions become available for assignments. ({accepted.length} accepted ·{' '}
                {pending.length} pending review)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {pending.map((q) => (
                <div key={q.id} className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge className="bg-amber-500/80 text-black">{QTYPE[q.type]}</Badge>
                    <Badge variant="secondary">{q.topic}</Badge>
                    <Badge variant="outline">Difficulty {q.difficulty}</Badge>
                  </div>
                  <p className="mt-2 text-sm">{q.question}</p>
                  {q.options && (
                    <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                      {q.options.map((o, i) => (
                        <li key={i} className={i === q.correctAnswer ? 'font-medium text-green-400' : ''}>
                          {i === q.correctAnswer ? '✓ ' : '· '}{o}
                        </li>
                      ))}
                    </ul>
                  )}
                  {q.type === 'SHORT_ANSWER' && (
                    <p className="mt-2 text-xs text-muted-foreground">Expected: {String(q.correctAnswer)}</p>
                  )}
                  <p className="mt-1 text-xs italic text-muted-foreground">{q.explanation}</p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" onClick={() => { setStatus(q, 'ACCEPTED'); rerender(); }}>
                      <Check className="mr-1 h-3.5 w-3.5" /> Accept
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { setStatus(q, 'REJECTED'); rerender(); }}>
                      <X className="mr-1 h-3.5 w-3.5" /> Reject
                    </Button>
                  </div>
                </div>
              ))}
              {pending.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Nothing waiting for review. Generate questions from a material above.
                </p>
              )}

              {accepted.length > 0 && (
                <div className="pt-4">
                  <p className="mb-2 text-xs font-medium tracking-wider text-muted-foreground">
                    ACCEPTED QUESTIONS ({accepted.length})
                  </p>
                  <div className="space-y-2">
                    {accepted.map((q) => (
                      <div key={q.id} className="flex items-start justify-between gap-3 rounded-lg glass-border bg-black/20 p-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="secondary">{QTYPE[q.type]}</Badge>
                            <Badge variant="outline">{q.topic}</Badge>
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-sm">{q.question}</p>
                        </div>
                        <Button size="sm" variant="ghost" className="shrink-0 text-destructive" onClick={() => { setStatus(q, 'REJECTED'); rerender(); }}>
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── assignments ── */}
        <TabsContent value="assignments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create assignment</CardTitle>
              <CardDescription>
                Built from your accepted AI-generated questions. Students see it in their class
                page and their results feed their mastery map.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Title</Label>
                <Input value={asgTitle} onChange={(e) => setAsgTitle(e.target.value)} placeholder="e.g. Quiz — CPU Scheduling" />
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Input value={asgDesc} onChange={(e) => setAsgDesc(e.target.value)} placeholder="What does it cover?" />
              </div>
              <div className="space-y-1.5">
                <Label>Deadline</Label>
                <Input type="date" value={asgDeadline} onChange={(e) => setAsgDeadline(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Time limit (minutes)</Label>
                <Input type="number" min={1} value={asgLimit} onChange={(e) => setAsgLimit(Number(e.target.value))} />
              </div>
              <div className="sm:col-span-2">
                <Button onClick={createAssignment} disabled={!asgTitle.trim() || accepted.length === 0}>
                  <ClipboardList className="mr-2 h-4 w-4" /> Assign {Math.min(accepted.length, 20)} questions to class
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {asgs.map((a) => {
              const subs = submissions.byAssignment(a.id);
              const avg = subs.length === 0 ? null : Math.round(subs.reduce((s, x) => s + x.score, 0) / subs.length);
              return (
                <Card key={a.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{a.title}</CardTitle>
                    <CardDescription>
                      Due {a.deadline} · {a.questionIds.length} questions · {a.timeLimitMin} min
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-muted-foreground">{subs.length}/{students.length} submitted</span>
                      {avg !== null && (
                        <Badge className="bg-primary/80">class avg {avg}</Badge>
                      )}
                    </div>
                    {subs.length > 0 && <Progress value={avg ?? 0} className="mt-3 h-2" />}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* ── students / analytics ── */}
        <TabsContent value="students" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-2"><CardDescription>Students</CardDescription>
                <CardTitle className="text-3xl">{students.length}</CardTitle></CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardDescription>Assignments</CardDescription>
                <CardTitle className="text-3xl">{asgs.length}</CardTitle></CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardDescription>Class average</CardDescription>
                <CardTitle className="text-3xl neon-text">{classAverage ?? '—'}</CardTitle></CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Class heatmap</CardTitle>
              <CardDescription>Mastery by student and topic — red means the class struggles there.</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {students.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No students yet — share the join code <span className="font-display neon-text-cyan">{classroom.joinCode}</span> with your class.
                </p>
              ) : topics.length === 0 ? (
                <p className="text-sm text-muted-foreground">Accept some AI-generated questions to unlock topic tracking.</p>
              ) : (
                <table className="w-full min-w-[540px] text-sm">
                  <thead>
                    <tr>
                      <th className="p-2 text-left text-xs font-medium tracking-wider text-muted-foreground">STUDENT</th>
                      {topics.map((t) => (
                        <th key={t} className="p-2 text-left text-xs font-medium tracking-wider text-muted-foreground">
                          {t.toUpperCase()}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {heatmap.map((row, i) => (
                      <tr key={i} className="border-t border-border/50">
                        <td className="p-2 font-medium">{row.name}</td>
                        {row.cells.map((c, j) => (
                          <td key={j} className="p-2">
                            {c.m === null ? (
                              <span className="text-xs text-muted-foreground">—</span>
                            ) : (
                              <span
                                className="inline-block rounded px-2 py-1 text-xs font-bold text-black"
                                style={{ backgroundColor: masteryColor(c.m) }}
                              >
                                {c.m}
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {students.map((s) => {
              const subs = submissions.byStudent(s.id).filter((x) => x.classId === classroom.id);
              const mast = mastery.forStudent(s.id, classroom.id);
              const avg = subs.length === 0 ? null : Math.round(subs.reduce((acc, y) => acc + y.score, 0) / subs.length);
              return (
                <Card key={s.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{s.name}</CardTitle>
                    <CardDescription>{subs.length} submission(s) · avg {avg ?? '—'}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {mast.length === 0 && (
                      <p className="text-xs text-muted-foreground">No topic activity yet.</p>
                    )}
                    {mast.map((m) => (
                      <div key={m.topic}>
                        <div className="mb-0.5 flex justify-between text-xs">
                          <span>{m.topic}</span>
                          <span className="text-muted-foreground">{m.mastery}% · {m.attempts} attempts</span>
                        </div>
                        <Progress value={m.mastery} className="h-1.5" />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
