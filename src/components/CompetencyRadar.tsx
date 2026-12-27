import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { COMPETENCIES } from '@/data/content';
import type { CompetencyScores } from '@/types';

export default function CompetencyRadar({ scores }: { scores: CompetencyScores }) {
  const data = COMPETENCIES.map((c) => ({
    dimension: c.shortName,
    score: scores.perCompetency[c.code].final,
    fullName: c.name,
  }));

  return (
    <ResponsiveContainer width="100%" height={340}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid />
        <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 12 }} />
        <PolarRadiusAxis domain={[0, 100]} tickCount={5} tick={{ fontSize: 10 }} />
        <Tooltip
          formatter={(value: number, _name: string, props: { payload?: { fullName?: string } }) => [
            `${value} · ${props?.payload?.fullName ?? ''}`,
            'Score',
          ]}
        />
        <Radar dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.35} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
