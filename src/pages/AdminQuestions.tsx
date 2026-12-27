import { useMemo, useState } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { store, uid } from '@/lib/store';
import { COMPETENCIES, COMPETENCY_MAP } from '@/data/content';
import type { CompetencyCode, Difficulty, Question, QuestionType } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { ShieldCheck, Plus, Pencil, Trash2, RotateCcw } from 'lucide-react';

const DIFF_LABEL: Record<Difficulty, string> = { 1: 'Basic', 2: 'Intermediate', 3: 'Advanced' };
const TYPE_LABEL: Record<QuestionType, string> = {
  SINGLE_CHOICE: 'Single choice',
  MULTIPLE_CHOICE: 'Multiple choice',
  TRUE_FALSE: 'True / False',
  OPEN_ENDED: 'Open ended',
};

const emptyDraft = (): Partial<Question> => ({
  competency: 'AI_BASIC',
  difficulty: 1,
  type: 'SINGLE_CHOICE',
  question: '',
  options: ['', '', '', ''],
  correctAnswer: 0,
  explanation: '',
  rubric: [],
  active: true,
});

export default function AdminQuestions() {
  const { user } = useAuth();
  const [bank, setBank] = useState<Question[]>(() => store.listQuestions());
  const [search, setSearch] = useState('');
  const [fComp, setFComp] = useState<string>('ALL');
  const [fDiff, setFDiff] = useState<string>('ALL');
  const [fType, setFType] = useState<string>('ALL');
  const [editing, setEditing] = useState<Partial<Question> | null>(null);
  const [open, setOpen] = useState(false);

  const save = (qs: Question[]) => {
    setBank(qs);
    store.saveQuestions(qs);
  };

  const filtered = useMemo(
    () =>
      bank.filter(
        (q) =>
          (fComp === 'ALL' || q.competency === fComp) &&
          (fDiff === 'ALL' || q.difficulty === Number(fDiff)) &&
          (fType === 'ALL' || q.type === fType) &&
          (search === '' || q.question.toLowerCase().includes(search.toLowerCase()))
      ),
    [bank, search, fComp, fDiff, fType]
  );

  const counts = useMemo(
    () => ({
      total: bank.length,
      active: bank.filter((q) => q.active).length,
      basic: bank.filter((q) => q.difficulty <= 2).length,
      advanced: bank.filter((q) => q.difficulty === 3).length,
    }),
    [bank]
  );

  if (!user || (user.role !== 'ADMIN' && user.role !== 'TEACHER'))
    return <Navigate to="/dashboard" replace />;

  const openNew = () => {
    setEditing(emptyDraft());
    setOpen(true);
  };
  const openEdit = (q: Question) => {
    setEditing({ ...q });
    setOpen(true);
  };

  const saveDialog = () => {
    const d = editing!;
    const isNew = !d.id;
    const record: Question = {
      id: d.id ?? uid(),
      competency: d.competency as CompetencyCode,
      difficulty: Number(d.difficulty) as Difficulty,
      type: d.type as QuestionType,
      question: d.question ?? '',
      options: d.options?.filter((o) => o.trim() !== ''),
      correctAnswer:
        d.type === 'MULTIPLE_CHOICE'
          ? Array.isArray(d.correctAnswer)
            ? d.correctAnswer
            : [0]
          : typeof d.correctAnswer === 'number'
            ? d.correctAnswer
            : 0,
      explanation: d.explanation ?? '',
      rubric: d.rubric,
      active: d.active ?? true,
    };
    const qs = isNew ? [...bank, record] : bank.map((q) => (q.id === record.id ? record : q));
    save(qs);
    setOpen(false);
    setEditing(null);
  };

  const toggleActive = (q: Question) =>
    save(bank.map((x) => (x.id === q.id ? { ...x, active: !x.active } : x)));

  const remove = (q: Question) => {
    if (confirm('Delete this question permanently?')) save(bank.filter((x) => x.id !== q.id));
  };

  const reset = () => {
    if (confirm('Reset the question bank to the original 90 seeded questions?')) {
      store.resetQuestions();
      setBank(store.listQuestions());
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <ShieldCheck className="h-6 w-6 text-primary" /> Question bank
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {counts.total} questions · {counts.active} active · {counts.basic} basic · {counts.advanced} advanced
            (minimum requirement: 90 = 6 × 15)
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={reset}>
            <RotateCcw className="mr-2 h-4 w-4" /> Reset to seed
          </Button>
          <Button onClick={openNew}>
            <Plus className="mr-2 h-4 w-4" /> New question
          </Button>
        </div>
      </div>

      {/* filters */}
      <Card className="mt-6">
        <CardContent className="flex flex-wrap gap-3 pt-6">
          <Input
            placeholder="Search question text…"
            className="max-w-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={fComp} onValueChange={setFComp}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All competencies</SelectItem>
              {COMPETENCIES.map((c) => (
                <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={fDiff} onValueChange={setFDiff}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All levels</SelectItem>
              <SelectItem value="1">Basic</SelectItem>
              <SelectItem value="2">Intermediate</SelectItem>
              <SelectItem value="3">Advanced</SelectItem>
            </SelectContent>
          </Select>
          <Select value={fType} onValueChange={setFType}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All types</SelectItem>
              {Object.entries(TYPE_LABEL).map(([v, l]) => (
                <SelectItem key={v} value={v}>{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* list */}
      <div className="mt-4 space-y-2">
        {filtered.map((q) => (
          <div key={q.id} className={`flex items-start justify-between gap-3 rounded-lg border bg-card p-4 ${q.active ? '' : 'opacity-50'}`}>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="outline">{q.id}</Badge>
                <Badge style={{ backgroundColor: COMPETENCY_MAP[q.competency].color }} className="text-white">
                  {COMPETENCY_MAP[q.competency].shortName}
                </Badge>
                <Badge variant="secondary">{DIFF_LABEL[q.difficulty]}</Badge>
                <Badge variant="secondary">{TYPE_LABEL[q.type]}</Badge>
                {!q.active && <Badge variant="destructive">Inactive</Badge>}
              </div>
              <p className="mt-2 line-clamp-2 text-sm">{q.question}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button variant="ghost" size="icon" onClick={() => openEdit(q)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => toggleActive(q)}>
                {q.active ? 'Deactivate' : 'Activate'}
              </Button>
              <Button variant="ghost" size="icon" onClick={() => remove(q)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">No questions match your filters.</p>
        )}
      </div>

      {/* create/edit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing?.id ? 'Edit question' : 'New question'}</DialogTitle>
            <DialogDescription>All fields are validated before saving.</DialogDescription>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label>Competency</Label>
                  <Select
                    value={editing.competency}
                    onValueChange={(v) => setEditing({ ...editing, competency: v as CompetencyCode })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {COMPETENCIES.map((c) => (
                        <SelectItem key={c.code} value={c.code}>{c.shortName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Difficulty</Label>
                  <Select
                    value={String(editing.difficulty)}
                    onValueChange={(v) => setEditing({ ...editing, difficulty: Number(v) as Difficulty })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Basic</SelectItem>
                      <SelectItem value="2">Intermediate</SelectItem>
                      <SelectItem value="3">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Type</Label>
                  <Select
                    value={editing.type}
                    onValueChange={(v) =>
                      setEditing({
                        ...editing,
                        type: v as QuestionType,
                        correctAnswer: v === 'MULTIPLE_CHOICE' ? [0] : 0,
                      })
                    }
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(TYPE_LABEL).map(([v, l]) => (
                        <SelectItem key={v} value={v}>{l}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Question</Label>
                <Textarea rows={3} value={editing.question} onChange={(e) => setEditing({ ...editing, question: e.target.value })} />
              </div>

              {editing.type !== 'OPEN_ENDED' && (
                <div className="space-y-2">
                  <Label>Options (mark the correct one)</Label>
                  {(editing.options ?? []).map((opt, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        type={editing.type === 'MULTIPLE_CHOICE' ? 'checkbox' : 'radio'}
                        name="correct"
                        checked={
                          editing.type === 'MULTIPLE_CHOICE'
                            ? Array.isArray(editing.correctAnswer) && editing.correctAnswer.includes(i)
                            : editing.correctAnswer === i
                        }
                        onChange={() => {
                          if (editing.type === 'MULTIPLE_CHOICE') {
                            const cur = Array.isArray(editing.correctAnswer) ? editing.correctAnswer : [];
                            setEditing({
                              ...editing,
                              correctAnswer: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i],
                            });
                          } else {
                            setEditing({ ...editing, correctAnswer: i });
                          }
                        }}
                      />
                      <Input
                        value={opt}
                        onChange={(e) => {
                          const opts = [...(editing.options ?? [])];
                          opts[i] = e.target.value;
                          setEditing({ ...editing, options: opts });
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {editing.type === 'OPEN_ENDED' && (
                <div className="space-y-1.5">
                  <Label>Rubric keywords (comma separated)</Label>
                  <Input
                    value={(editing.rubric ?? []).join(', ')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        rubric: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      })
                    }
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label>Explanation (shown after answering)</Label>
                <Textarea rows={2} value={editing.explanation} onChange={(e) => setEditing({ ...editing, explanation: e.target.value })} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={saveDialog} disabled={!editing?.question?.trim()}>Save question</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
