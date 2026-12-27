import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { store } from '@/lib/store';
import {
  getAssessment,
  persist,
  submitAnswer,
} from '@/services/assessmentService';
import { overallConfidence, selectNextQuestion } from '@/services/adaptiveEngine';
import { COMPETENCY_MAP } from '@/data/content';
import type { Question } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { CheckCircle2, XCircle, BrainCircuit } from 'lucide-react';

const TYPE_LABEL: Record<Question['type'], string> = {
  SINGLE_CHOICE: 'Single choice',
  MULTIPLE_CHOICE: 'Multiple choice',
  TRUE_FALSE: 'True / False',
  OPEN_ENDED: 'Open ended (AI graded)',
};

export default function AssessmentRun() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [assessment, setAssessment] = useState(() => getAssessment(id ?? ''));
  const [next, setNext] = useState(() =>
    assessment ? selectNextQuestion(assessment, store.listQuestions()) : null
  );
  const [picked, setPicked] = useState<number | null>(null);
  const [pickedMulti, setPickedMulti] = useState<number[]>([]);
  const [openText, setOpenText] = useState('');
  const [feedback, setFeedback] = useState<{ correct: boolean; text: string } | null>(null);
  const [phase, setPhase] = useState<'question' | 'feedback'>('question');
  const [startTime, setStartTime] = useState(() => Date.now());

  // route to the correct phase if the assessment has moved on
  useEffect(() => {
    if (!assessment) return;
    if (assessment.status === 'DIALOGUE') navigate(`/assessment/${assessment.id}/dialogue`, { replace: true });
    else if (assessment.status === 'PRACTICAL') navigate(`/assessment/${assessment.id}/practical`, { replace: true });
    else if (assessment.status === 'COMPLETED') navigate(`/assessment/${assessment.id}/result`, { replace: true });
  }, [assessment, navigate]);

  const question = next?.question ?? null;
  const confidence = useMemo(() => (assessment ? overallConfidence(assessment) : 0), [assessment]);

  if (!user) return <Navigate to="/login" replace />;
  if (!assessment || assessment.userId !== user.id) return <Navigate to="/dashboard" replace />;

  const progressPct = Math.min(100, Math.round((assessment.answers.length / assessment.maxQuestions) * 100));

  const submit = () => {
    if (!question) return;
    let answer: string | number | number[] | null = null;
    if (question.type === 'OPEN_ENDED') {
      if (openText.trim().length < 3) return;
      answer = openText;
    } else if (question.type === 'MULTIPLE_CHOICE') {
      if (pickedMulti.length === 0) return;
      answer = pickedMulti;
    } else {
      if (picked === null) return;
      answer = picked;
    }

    const updated = submitAnswer(
      { ...assessment },
      question,
      answer,
      Date.now() - startTime
    );
    const last = updated.answers[updated.answers.length - 1];
    const correct = last.isCorrect === true;
    setAssessment(updated);
    setFeedback({
      correct,
      text:
        last.isCorrect === null || question.type === 'OPEN_ENDED'
          ? `AI rubric score: ${last.aiScore}/100. ${question.explanation}`
          : `${correct ? 'Correct.' : 'Incorrect.'} ${question.explanation}`,
    });
    setPhase('feedback');
  };

  const advance = () => {
    const sel = selectNextQuestion(assessment, store.listQuestions());
    if (assessment.status !== 'OBJECTIVE' || sel === null) {
      persist(assessment);
      navigate(`/assessment/${assessment.id}/dialogue`);
      return;
    }
    setNext(sel);
    setPicked(null);
    setPickedMulti([]);
    setOpenText('');
    setFeedback(null);
    setPhase('question');
    setStartTime(Date.now());
  };

  const comp = question ? COMPETENCY_MAP[question.competency] : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* header */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BrainCircuit className="h-4 w-4 text-primary" />
          Adaptive assessment
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-muted-foreground">
            Question <span className="font-semibold text-foreground">{assessment.answers.length + (phase === 'question' ? 1 : 0)}</span>
          </span>
          <span className="text-muted-foreground">
            Confidence <span className="font-semibold text-foreground">{confidence}%</span>
          </span>
        </div>
      </div>
      <Progress value={progressPct} className="mb-8" />

      {!question && (
        <Card>
          <CardHeader>
            <CardTitle>Preparing your next question…</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={advance}>Continue</Button>
          </CardContent>
        </Card>
      )}

      {question && comp && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge style={{ backgroundColor: comp.color }} className="text-white">
                {comp.name}
              </Badge>
              <Badge variant="secondary">Difficulty {question.difficulty}/3</Badge>
              <Badge variant="outline">{TYPE_LABEL[question.type]}</Badge>
              {next?.explanation.reason.startsWith('Diagnostic') && (
                <Badge variant="outline" className="border-dashed">Diagnostic</Badge>
              )}
            </div>
            <CardTitle className="mt-3 text-xl leading-relaxed">{question.question}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {phase === 'question' && (
              <>
                {(question.type === 'SINGLE_CHOICE' || question.type === 'TRUE_FALSE') && (
                  <RadioGroup
                    value={picked !== null ? String(picked) : ''}
                    onValueChange={(v) => setPicked(Number(v))}
                    className="space-y-2"
                  >
                    {question.options!.map((opt, i) => (
                      <Label
                        key={i}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 hover:bg-muted/50"
                      >
                        <RadioGroupItem value={String(i)} />
                        <span className="text-sm">{opt}</span>
                      </Label>
                    ))}
                  </RadioGroup>
                )}

                {question.type === 'MULTIPLE_CHOICE' && (
                  <div className="space-y-2">
                    {question.options!.map((opt, i) => (
                      <Label
                        key={i}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 hover:bg-muted/50"
                      >
                        <Checkbox
                          checked={pickedMulti.includes(i)}
                          onCheckedChange={(checked) =>
                            setPickedMulti((prev) =>
                              checked ? [...prev, i] : prev.filter((x) => x !== i)
                            )
                          }
                        />
                        <span className="text-sm">{opt}</span>
                      </Label>
                    ))}
                  </div>
                )}

                {question.type === 'OPEN_ENDED' && (
                  <div className="space-y-2">
                    <Textarea
                      rows={6}
                      placeholder="Type your answer. The AI grader checks it against a rubric of expected concepts…"
                      value={openText}
                      onChange={(e) => setOpenText(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Graded on concept coverage against a hidden rubric — be specific, use
                      examples, and cover the key ideas.
                    </p>
                  </div>
                )}

                <Button className="w-full" size="lg" onClick={submit}>
                  Submit answer
                </Button>
              </>
            )}

            {phase === 'feedback' && feedback && (
              <div className="space-y-4">
                <div
                  className={`flex items-start gap-3 rounded-lg border p-4 ${
                    feedback.correct ? 'border-green-500/40 bg-green-50 dark:bg-green-950/30' : 'border-red-500/40 bg-red-50 dark:bg-red-950/30'
                  }`}
                >
                  {feedback.correct ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                  )}
                  <p className="text-sm">{feedback.text}</p>
                </div>
                <Button className="w-full" size="lg" onClick={advance}>
                  {assessment.status === 'OBJECTIVE' ? 'Next question →' : 'Finish objective phase →'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <p className="mt-6 text-center text-xs text-muted-foreground">
        <Link to="/dashboard" className="hover:underline">Save & exit to dashboard</Link> — progress is kept.
      </p>
    </div>
  );
}
