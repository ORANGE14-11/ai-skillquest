import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { getAssessment, practicalTarget, practicalTaskFor, submitPractical } from '@/services/assessmentService';
import { COMPETENCY_MAP } from '@/data/content';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Hammer, Loader2 } from 'lucide-react';

export default function PracticalTaskPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(() => getAssessment(id ?? ''));
  const [submission, setSubmission] = useState('');
  const [grading, setGrading] = useState(false);

  useEffect(() => {
    if (!assessment) return;
    if (assessment.status === 'OBJECTIVE') navigate(`/assessment/${assessment.id}`, { replace: true });
    else if (assessment.status === 'DIALOGUE') navigate(`/assessment/${assessment.id}/dialogue`, { replace: true });
    else if (assessment.status === 'COMPLETED') navigate(`/assessment/${assessment.id}/result`, { replace: true });
  }, [assessment, navigate]);

  const target = useMemo(() => (assessment ? practicalTarget(assessment) : null), [assessment]);

  if (!user) return <Navigate to="/login" replace />;
  if (!assessment || assessment.userId !== user.id || !target) return <Navigate to="/dashboard" replace />;

  const task = practicalTaskFor(target);
  const comp = COMPETENCY_MAP[target];

  const submit = () => {
    if (submission.trim().length < 20) return;
    setGrading(true);
    // simulate AI evaluation latency
    setTimeout(() => {
      const updated = submitPractical({ ...assessment }, task.id, submission);
      setAssessment(updated);
      navigate(`/assessment/${updated.id}/result`);
    }, 1200);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 text-center">
        <Hammer className="mx-auto h-8 w-8 text-primary" />
        <h1 className="mt-2 text-2xl font-bold">Practical AI challenge</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your weakest dimension: <span className="font-medium text-foreground">{comp.name}</span>
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge style={{ backgroundColor: comp.color }} className="text-white">{comp.shortName}</Badge>
            <Badge variant="secondary">Difficulty {task.difficulty}/3</Badge>
          </div>
          <CardTitle className="mt-2">{task.title}</CardTitle>
          <CardDescription className="text-sm leading-relaxed text-foreground/80">
            {task.scenario}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border bg-muted/40 p-4">
            <p className="mb-2 text-sm font-medium">Your task</p>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              {task.instructions.map((ins, i) => (
                <li key={i}>{ins}</li>
              ))}
            </ol>
          </div>

          <div className="space-y-2">
            <Textarea
              rows={12}
              placeholder="Work on the task here — describe your analysis, your improved prompt, your policy, or your workflow in detail. The AI evaluator grades against expected elements…"
              value={submission}
              onChange={(e) => setSubmission(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              {submission.trim().length < 20
                ? 'Write at least a few sentences — depth and specifics earn points.'
                : `${submission.trim().split(/\s+/).length} words written`}
            </p>
          </div>

          <Button size="lg" className="w-full" disabled={submission.trim().length < 20 || grading} onClick={submit}>
            {grading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> AI evaluator grading…
              </>
            ) : (
              'Submit for AI evaluation'
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
