import { Navigate } from 'react-router';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '@/hooks/useAuth';
import { userAssessments } from '@/services/assessmentService';
import { COMPETENCIES } from '@/data/content';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LineChart as LineChartIcon } from 'lucide-react';

export default function ProgressPage() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  const completed = [...userAssessments(user.id)].reverse(); // chronological

  const overallData = completed.map((a, i) => ({
    name: `#${i + 1}`,
    score: a.scores!.overall,
    date: new Date(a.completedAt!).toLocaleDateString(),
  }));

  const perCompetencyData = completed.map((a, i) => {
    const row: Record<string, number | string> = { name: `#${i + 1}` };
    for (const c of COMPETENCIES) row[c.code] = a.scores!.perCompetency[c.code].final;
    return row;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="flex items-center gap-2 text-2xl font-bold">
        <LineChartIcon className="h-6 w-6 text-primary" /> Your growth over time
      </h1>
      <p className="mt-2 text-muted-foreground">
        {completed.length === 0
          ? 'Complete at least one assessment to see your trend.'
          : `${completed.length} completed assessment(s) — retake the assessment to compare radars and watch dimensions climb.`}
      </p>

      {completed.length > 0 && (
        <>
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Overall score trend</CardTitle>
              <CardDescription>Across all completed assessments</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={overallData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip
                    formatter={(value: number, _n: string, props: { payload?: { date?: string } }) => [
                      `${value}/100 · ${props?.payload?.date ?? ''}`,
                      'Overall',
                    ]}
                  />
                  <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Dimension trends</CardTitle>
              <CardDescription>Each of the six competencies over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={perCompetencyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  {COMPETENCIES.map((c) => (
                    <Line
                      key={c.code}
                      type="monotone"
                      dataKey={c.code}
                      stroke={c.color}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-4 flex flex-wrap gap-3">
                {COMPETENCIES.map((c) => (
                  <span key={c.code} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                    {c.shortName}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
