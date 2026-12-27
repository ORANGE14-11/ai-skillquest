import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import {
  assignments,
  genQuestions,
  mastery,
  mistakes,
  submissions,
  classMembersSvc,
} from '@/services/platformService';
import { shortAnswerScore } from '@/services/contentAI';
import { uid } from '@/lib/store';
import type { GeneratedQuestion } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CheckCircle2, XCircle, Swords } from 'lucide-react';
import { hasServerSession } from '@/services/apiClient';
import { submitServerAssignment } from '@/services/serverSync';
import { toast } from 'sonner';

export default function QuizRun() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const assignment = assignments.list().find((a) => a.id === id);
  const questions = useMemo(
    () =>
      assignment
        ? genQuestions
            .list()
            .filter((q) => assignment.questionIds.includes(q.id) && q.status === 'ACCEPTED')
        : [],
    [assignment]
  );

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [shortText, setShortText] = useState('');
  const [results, setResults] = useState<
    { questionId: string; userAnswer: string | number | null; isCorrect: boolean }[]
  >([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; text: string } | null>(null);

  if (!user) return <Navigate to="/login" replace />;
  if (!assignment) return <Navigate to="/classes" replace />;
  if (!classMembersSvc.isMember(assignment.classId, user.id)) return <Navigate to="/classes" replace />;
  if (submissions.myForAssignment(assignment.id, user.id))
    return <Navigate to={`/classes/${assignment.classId}`} replace />;

  const q: GeneratedQuestion | undefined = questions[idx];
  const isLast = idx === questions.length - 1;

  const gradeCurrent = (): boolean | null => {
    if (!q) return null;
    if (q.type === 'SHORT_ANSWER') {
      if (shortText.trim().length < 3) return null;
      return shortAnswerScore(String(q.correctAnswer), shortText) >= 60;
    }
    if (picked === null) return null;
    return picked === q.correctAnswer;
  };

  const submit = () => {
    if (!q) return;
    const correct = gradeCurrent();
    if (correct === null) return;

    const userAnswer: string | number | null =
      q.type === 'SHORT_ANSWER' ? shortText : picked;
    const rec = { questionId: q.id, userAnswer, isCorrect: correct };
    const newResults = [...results, rec];
    setResults(newResults);

    // record mistake + mastery immediately
    mastery.record(user.id, assignment.classId, q.topic, correct);
    if (!correct) {
      mistakes.add({
        studentId: user.id,
        classId: assignment.classId,
        topic: q.topic,
        questionId: q.id,
        questionText: q.question,
        studentAnswer: String(userAnswer ?? '(blank)'),
        correctAnswer:
          q.type === 'SHORT_ANSWER'
            ? String(q.correctAnswer)
            : String(q.options?.[q.correctAnswer as number] ?? ''),
        explanation: q.explanation,
      });
    }

    setFeedback({
      correct,
      text: correct
        ? `Correct. ${q.explanation}`
        : `${q.type === 'SHORT_ANSWER' ? 'Not quite.' : 'Incorrect.'} ${q.explanation}`,
    });
  };

  const advance = async () => {
    if (isLast) {
      // Save locally first so a failed network request never loses student work.
      const score = Math.round(
        (results.reduce((s, r) => s + (r.isCorrect ? 1 : 0), 0) / Math.max(1, results.length)) * 100
      );
      const subs = submissions.list();
      subs.push({
        id: uid(),
        assignmentId: assignment.id,
        studentId: user.id,
        classId: assignment.classId,
        answers: results,
        score,
        submittedAt: new Date().toISOString(),
      });
      submissions.save(subs);
      if (hasServerSession() && /^\d+$/.test(assignment.id)) {
        try {
          await submitServerAssignment(assignment.id, results, score);
          toast.success('Submission saved to MySQL.');
        } catch (error) {
          toast.warning(`Submission preserved locally; server save failed. ${error instanceof Error ? error.message : ''}`);
        }
      } else {
        toast.success('Submission saved in offline browser mode.');
      }
      navigate(`/classes/${assignment.classId}`);
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
    setShortText('');
    setFeedback(null);
  };

  if (questions.length === 0)
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="text-muted-foreground">This assignment has no accepted questions yet.</p>
        <Button className="mt-4" asChild>
          <a href={`/classes/${assignment.classId}`}>Back to class</a>
        </Button>
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 text-center">
        <Swords className="mx-auto h-8 w-8 text-primary" />
        <h1 className="font-display mt-2 text-xl font-bold tracking-widest neon-text">
          {assignment.title.toUpperCase()}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Question {Math.min(idx + 1, questions.length)} of {questions.length}
        </p>
      </div>
      <Progress value={((idx + 1) / questions.length) * 100} className="mb-8" />

      {q && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-primary/80">{q.topic}</Badge>
              <Badge variant="secondary">
                {q.type === 'SINGLE_CHOICE' ? 'Multiple choice' : q.type === 'TRUE_FALSE' ? 'True / False' : 'Short answer'}
              </Badge>
              <Badge variant="outline">Difficulty {q.difficulty}</Badge>
            </div>
            <CardTitle className="mt-3 text-xl leading-relaxed">{q.question}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {!feedback && (
              <>
                {q.type !== 'SHORT_ANSWER' && (
                  <RadioGroup
                    value={picked !== null ? String(picked) : ''}
                    onValueChange={(v) => setPicked(Number(v))}
                    className="space-y-2"
                  >
                    {q.options!.map((opt, i) => (
                      <Label
                        key={i}
                        className="flex cursor-pointer items-center gap-3 rounded-lg glass-border bg-black/20 p-4 transition-colors hover:bg-primary/10"
                      >
                        <RadioGroupItem value={String(i)} />
                        <span className="text-sm">{opt}</span>
                      </Label>
                    ))}
                  </RadioGroup>
                )}
                {q.type === 'SHORT_ANSWER' && (
                  <Textarea
                    rows={5}
                    placeholder="Write your answer — graded by concept coverage…"
                    value={shortText}
                    onChange={(e) => setShortText(e.target.value)}
                  />
                )}
                <Button className="w-full" size="lg" onClick={submit}>
                  Submit answer
                </Button>
              </>
            )}

            {feedback && (
              <div className="space-y-4">
                <div
                  className={`flex items-start gap-3 rounded-lg border p-4 ${
                    feedback.correct
                      ? 'border-green-500/40 bg-green-500/10'
                      : 'border-red-500/40 bg-red-500/10'
                  }`}
                >
                  {feedback.correct ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                  )}
                  <p className="text-sm">{feedback.text}</p>
                </div>
                <Button className="w-full" size="lg" onClick={advance}>
                  {isLast ? 'Finish quest →' : 'Next question →'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
