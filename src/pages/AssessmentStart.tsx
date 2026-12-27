import { Navigate, useNavigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { createAssessment } from '@/services/assessmentService';
import { COMPETENCIES } from '@/data/content';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Clock, ListChecks, MessagesSquare, Hammer } from 'lucide-react';

export default function AssessmentStart() {
  const { user } = useAuth();
  const navigate = useNavigate();
  if (!user) return <Navigate to="/login" replace />;

  const start = () => {
    const a = createAssessment(user.id);
    navigate(`/assessment/${a.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-bold">Start a new assessment</h1>
      <p className="mt-2 text-muted-foreground">
        The adaptive engine starts with a diagnostic question for each of the six competencies,
        then targets your weakest areas. It stops as soon as it is confident — usually 18–30
        questions — before moving to dialogue and practical phases.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <Clock className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">15–25 min</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Typical total time across all three phases.
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <ListChecks className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">18–30 adaptive questions</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Stops when confidence ≥ 85% and at least 18 questions answered.
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <MessagesSquare className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Dialogue + practical</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            AI interview on your two weakest dimensions, then one hands-on task.
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Competencies evaluated</CardTitle>
          <CardDescription>All six dimensions, weighted equally in the overall score.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {COMPETENCIES.map((c, i) => (
            <div key={c.code} className="flex items-start gap-3">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white"
                style={{ backgroundColor: c.color }}
              >
                {i + 1}
              </span>
              <div>
                <p className="text-sm font-medium">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c.description}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="mt-8 flex justify-center">
        <Button size="lg" onClick={start}>
          <Hammer className="mr-2 h-4 w-4" /> Start adaptive assessment
        </Button>
      </div>
    </div>
  );
}
