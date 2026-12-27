import type {
  CompetencyCode,
  CompetencyScores,
  DialogueResult,
  PracticalResult,
  PracticalTask,
  Report,
} from '@/types';
import { COMPETENCY_MAP, levelFor } from '@/data/content';

// ── simulated AI provider layer ────────────────────────────────────────────
// In production these call an LLM API (OpenRouter etc.) with structured
// prompts. For this demo they are deterministic heuristic graders with the
// same typed contracts: typed input in, validated score + feedback out.

function norm(s: string): string {
  return s.toLowerCase();
}

function countHits(text: string, rubric: string[]): { hits: string[]; missed: string[] } {
  const t = norm(text);
  const hits = rubric.filter((k) => t.includes(norm(k)));
  return { hits, missed: rubric.filter((k) => !hits.includes(k)) };
}

/** generic length/thinness penalty guard against one-word answers */
function richness(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 5) return 0.3;
  if (words < 15) return 0.7;
  return 1;
}

export interface GradeResult {
  score: number;
  feedback: string;
  missingConcepts: string[];
  matchedConcepts: string[];
}

export function gradeOpenEnded(_question: string, rubric: string[], answer: string): GradeResult {
  const { hits, missed } = countHits(answer, rubric);
  const base = rubric.length === 0 ? 50 : (hits.length / rubric.length) * 100;
  const score = Math.round(base * richness(answer));
  const feedback =
    score >= 80
      ? `Strong answer — covered ${hits.length}/${rubric.length} expected concepts. ${missed.length ? 'Could also mention: ' + missed.join(', ') + '.' : 'Well done.'}`
      : score >= 50
        ? `Partial answer — matched ${hits.length}/${rubric.length} expected concepts (${hits.join(', ')}). Missing: ${missed.join(', ')}. Expand with specifics and examples.`
        : `Weak answer — only ${hits.length}/${rubric.length} expected concepts found. A stronger answer addresses: ${missed.join(', ')}.`;
  return { score, feedback, missingConcepts: missed, matchedConcepts: hits };
}

export function evaluateDialogueTurn(
  competency: CompetencyCode,
  rubric: string[],
  answer: string
): GradeResult {
  const r = gradeOpenEnded(competency, rubric, answer);
  return { ...r, feedback: `[AI evaluator · ${COMPETENCY_MAP[competency].shortName}] ${r.feedback}` };
}

export function finalizeDialogue(
  competency: CompetencyCode,
  turnScores: number[]
): DialogueResult {
  const score = Math.round(turnScores.reduce((s, x) => s + x, 0) / Math.max(1, turnScores.length));
  return {
    competency,
    turns: [], // caller fills turns; score kept here
    score,
  };
}

export function evaluatePractical(task: PracticalTask, submission: string): PracticalResult {
  const { hits, missed } = countHits(submission, task.expectedElements);
  const base = (hits.length / task.expectedElements.length) * 100;
  const score = Math.round(base * richness(submission));
  const strengths = hits.slice(0, 4).map((h) => `Addressed: ${h}`);
  const weaknesses = missed.map((m) => `Missing: ${m}`);
  const feedback =
    score >= 80
      ? `Excellent practical work — your submission covered ${hits.length}/${task.expectedElements.length} expected elements and demonstrated real AI-era judgment.`
      : score >= 50
        ? `Solid foundation — you covered ${hits.length}/${task.expectedElements.length} elements. To strengthen: address ${missed.join(', ')}.`
        : `Your submission needs more depth — only ${hits.length}/${task.expectedElements.length} expected elements found. Revisit the instructions and specifically cover: ${missed.join(', ')}.`;
  return { taskId: task.id, competency: task.competency, submission, aiScore: score, feedback, strengths, weaknesses };
}

// ── scoring: 40% objective + 30% dialogue + 30% practical ─────────────────
export function computeScores(input: {
  objective: Record<CompetencyCode, number>;
  dialogue: Partial<Record<CompetencyCode, number>>;
  practical: Partial<Record<CompetencyCode, number>>;
}): CompetencyScores {
  const codes = Object.keys(input.objective) as CompetencyCode[];
  const perCompetency = {} as CompetencyScores['perCompetency'];
  let sum = 0;
  for (const code of codes) {
    const obj = input.objective[code];
    // dialogue/practical measured for targeted competencies; others inherit objective
    const dia = input.dialogue[code] ?? obj;
    const pra = input.practical[code] ?? obj;
    const final = Math.round(obj * 0.4 + dia * 0.3 + pra * 0.3);
    perCompetency[code] = {
      objective: Math.round(obj),
      dialogue: Math.round(dia),
      practical: Math.round(pra),
      final,
      confidence: 0, // filled by caller (adaptive confidence)
    };
    sum += final;
  }
  const overall = Math.round(sum / codes.length);
  return { perCompetency, overall, level: levelFor(overall) };
}

// ── report generator ───────────────────────────────────────────────────────
const IMPROVEMENT_TIPS: Record<CompetencyCode, string> = {
  AI_BASIC: 'Study core AI concepts — how models learn, why hallucinations happen, and what "generalization" means. Short daily readings beat occasional cramming.',
  PROMPT: 'Practice rewriting vague prompts with role, context, constraints and examples. Keep a personal prompt journal of before/after versions.',
  TOOLS: 'Try at least two tool categories hands-on (e.g. an LLM assistant + an image or data tool) and build one small multi-tool workflow end to end.',
  EVALUATION: 'Train yourself to spot-check every AI fact: verify citations, cross-check numbers, and hunt for unsupported claims in sample AI output weekly.',
  COLLAB: 'Design workflows where AI drafts and you decide. Practice explaining your final decisions — accountability is the skill.',
  ETHICS: 'Learn the data rules that apply to your context (privacy law, company policy), and practice anonymizing data before prompting.',
};

export function generateReport(scores: CompetencyScores, evidence: string): Report {
  const entries = Object.entries(scores.perCompetency) as [
    CompetencyCode,
    CompetencyScores['perCompetency'][CompetencyCode],
  ][];
  const sorted = [...entries].sort((a, b) => b[1].final - a[1].final);
  const top = sorted.slice(0, 3);
  const bottom = sorted.slice(-3).reverse();
  const weakest = bottom[0][0];

  const plan = [
    {
      week: 'Week 1',
      focus: `Foundation: ${COMPETENCY_MAP[bottom[2]?.[0] ?? weakest].name} & ${COMPETENCY_MAP[bottom[1]?.[0] ?? weakest].name}`,
      activities: [
        `Daily 20-minute review of ${COMPETENCY_MAP[bottom[2]?.[0] ?? weakest].shortName} fundamentals`,
        `Redo 5 missed questions in ${COMPETENCY_MAP[bottom[1]?.[0] ?? weakest].shortName}`,
        'Keep an AI-usage log: what you asked, what you verified',
      ],
    },
    {
      week: 'Week 2',
      focus: `Deep dive: ${COMPETENCY_MAP[weakest].name}`,
      activities: [
        IMPROVEMENT_TIPS[weakest],
        'Complete one hands-on exercise and self-check against the rubric',
        'Teach one concept from this dimension to a colleague or friend',
      ],
    },
    {
      week: 'Week 3',
      focus: 'Application under real conditions',
      activities: [
        'Apply the weakest competency in one real work or study task',
        `Run a practical task in ${COMPETENCY_MAP[weakest].shortName} mode and compare with your first attempt`,
        'Practice verifying AI output without being told what to look for',
      ],
    },
    {
      week: 'Week 4',
      focus: 'Re-assessment & consolidation',
      activities: [
        'Retake the AI SkillQuest assessment and compare radar charts',
        'Target: +10 points on your two weakest competencies',
        'Write a personal AI usage checklist based on what you learned',
      ],
    },
  ];

  return {
    overallScore: scores.overall,
    level: scores.level,
    summary:
      `Overall score ${scores.overall}/100 — ${scores.level}. ` +
      `Strongest dimension: ${COMPETENCY_MAP[top[0][0]].name} (${top[0][1].final}). ` +
      `Priority improvement: ${COMPETENCY_MAP[weakest].name} (${scores.perCompetency[weakest].final}). ` +
      `Assessment evidence: ${evidence}.`,
    strengths: top.map(([code, s]) => ({
      competency: code,
      score: s.final,
      note: `${COMPETENCY_MAP[code].name} is a current strength — objective ${s.objective}, dialogue ${s.dialogue}, practical ${s.practical}.`,
    })),
    weaknesses: bottom.map(([code, s]) => ({
      competency: code,
      score: s.final,
      note: `${COMPETENCY_MAP[code].name} needs work (${IMPROVEMENT_TIPS[code]})`,
    })),
    learningPlan: plan,
    generatedAt: new Date().toISOString(),
  };
}
