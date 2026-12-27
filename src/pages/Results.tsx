import { Navigate, useParams } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { getAssessment } from '@/services/assessmentService';
import { COMPETENCIES, COMPETENCY_MAP } from '@/data/content';
import CompetencyRadar from '@/components/CompetencyRadar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Link } from 'react-router';
import { Award, TrendingUp, CalendarDays, Sparkles } from 'lucide-react';

export default function Results() {
  const { id } = useParams();
  const { user } = useAuth();
  const assessment = getAssessment(id ?? '');

  if (!user) return <Navigate to="/login" replace />;
  if (!assessment || assessment.userId !== user.id) return <Navigate to="/dashboard" replace />;
  if (assessment.status !== 'COMPLETED' || !assessment.scores || !assessment.report)
    return <Navigate to={`/assessment/${assessment.id}`} replace />;

  const { scores, report } = assessment;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      {/* header */}
      <div className="text-center">
        <Award className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-3 text-3xl font-bold">AI Competency Report</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Completed {new Date(assessment.completedAt!).toLocaleString()}
        </p>
        <div className="mt-6 inline-flex flex-col items-center rounded-2xl border bg-card px-10 py-6 shadow-sm">
          <span className="text-6xl font-bold tabular-nums">{report.overallScore}</span>
          <span className="text-muted-foreground">/ 100</span>
          <Badge className="mt-3 bg-primary px-4 py-1 text-sm">{report.level}</Badge>
        </div>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-muted-foreground">{report.summary}</p>
      </div>

      {/* radar + per-competency */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Six-dimension radar</CardTitle>
            <CardDescription>Final score = 40% objective + 30% dialogue + 30% practical</CardDescription>
          </CardHeader>
          <CardContent>
            <CompetencyRadar scores={scores} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dimension breakdown</CardTitle>
            <CardDescription>Confidence reflects consistency and volume of evidence</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {COMPETENCIES.map((c) => {
              const s = scores.perCompetency[c.code];
              return (
                <div key={c.code}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-muted-foreground">
                      {s.final}/100 · confidence {s.confidence}%
                    </span>
                  </div>
                  <Progress value={s.final} className="h-2" />
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Objective {s.objective} · Dialogue {s.dialogue} · Practical {s.practical}
                  </p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* strengths / weaknesses */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <TrendingUp className="h-5 w-5" /> Strongest areas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.strengths.map((s) => (
              <div key={s.competency} className="rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{COMPETENCY_MAP[s.competency].name}</span>
                  <Badge variant="secondary">{s.score}/100</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{s.note}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-600">
              <Sparkles className="h-5 w-5" /> Improvement areas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.weaknesses.map((w) => (
              <div key={w.competency} className="rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{COMPETENCY_MAP[w.competency].name}</span>
                  <Badge variant="secondary">{w.score}/100</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{w.note}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* practical + dialogue evidence */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Practical task evaluation</CardTitle>
            {assessment.practical && (
              <CardDescription>
                {COMPETENCY_MAP[assessment.practical.competency].name} · score{' '}
                {assessment.practical.aiScore}/100
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {assessment.practical ? (
              <>
                <p>{assessment.practical.feedback}</p>
                {assessment.practical.strengths.length > 0 && (
                  <div>
                    <p className="font-medium">Strengths</p>
                    <ul className="list-disc pl-5 text-muted-foreground">
                      {assessment.practical.strengths.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                )}
                {assessment.practical.weaknesses.length > 0 && (
                  <div>
                    <p className="font-medium">Gaps</p>
                    <ul className="list-disc pl-5 text-muted-foreground">
                      {assessment.practical.weaknesses.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <p className="text-muted-foreground">No practical task recorded.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Dialogue evidence</CardTitle>
            <CardDescription>AI-interviewed dimensions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(assessment.dialogues ?? []).map((d) => (
              <div key={d.competency} className="rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{COMPETENCY_MAP[d.competency].name}</span>
                  <Badge variant="secondary">{d.score}/100</Badge>
                </div>
                <div className="mt-2 max-h-40 space-y-2 overflow-y-auto text-xs text-muted-foreground">
                  {d.turns.filter((t) => t.role === 'USER').map((t, i) => (
                    <p key={i} className="rounded bg-muted/50 p-2">
                      <span className="font-medium text-foreground">{t.score}/100:</span> {t.text}
                    </p>
                  ))}
                </div>
              </div>
            ))}
            {(assessment.dialogues ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">No dialogue recorded.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 30-day plan */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" /> Personalized 30-day learning plan
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {report.learningPlan.map((w) => (
            <div key={w.week} className="rounded-lg border p-4">
              <p className="font-semibold text-primary">{w.week}</p>
              <p className="mt-1 text-sm font-medium">{w.focus}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {w.activities.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="mt-8 flex justify-center gap-3">
        <Button asChild variant="outline">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
        <Button asChild>
          <Link to="/assessment/start">Retake assessment</Link>
        </Button>
      </div>
    </div>
  );
}
