import type {
  AdaptiveExplanation,
  AnswerRecord,
  Assessment,
  CompetencyCode,
  Difficulty,
  Question,
} from '@/types';
import { COMPETENCIES } from '@/data/content';

// ── competency-aware adaptive engine ───────────────────────────────────────
// Every competency starts at estimate 50/100, difficulty 1.
// Diagnostic phase: one question per competency (first 6 questions).
// Then: pick the competency with the lowest confidence-weighted estimate
// that still has unused questions, at its current difficulty.
// Stopping: minimum 18 questions AND confidence >= threshold, OR max questions.

const clamp = (d: number): Difficulty => Math.min(3, Math.max(1, d)) as Difficulty;

export function initialCompetencyState() {
  return Object.fromEntries(
    COMPETENCIES.map((c) => [
      c.code,
      { estimate: 50, difficulty: 1 as Difficulty, asked: 0, correct: 0, totalScore: 0, maxScore: 0 },
    ])
  ) as Assessment['competencyState'];
}

/** consistency of recent performance drives confidence */
export function confidenceOf(state: Assessment['competencyState'][CompetencyCode]): number {
  const consistency =
    state.asked === 0 ? 0.5 : 1 - Math.min(0.5, Math.abs(state.estimate / 100 - state.correct / state.asked));
  const volume = Math.min(1, state.asked / 4); // 4+ questions → full volume credit
  return Math.round((0.7 * consistency + 0.3 * volume) * 100);
}

export function overallConfidence(a: Assessment): number {
  const codes = COMPETENCIES.map((c) => c.code);
  return Math.round(codes.reduce((s, c) => s + confidenceOf(a.competencyState[c]), 0) / codes.length);
}

export function shouldStop(a: Assessment): boolean {
  const conf = overallConfidence(a);
  const n = a.answers.length;
  if (n >= a.maxQuestions) return true;
  return n >= a.minQuestions && conf >= a.confidenceThreshold;
}

/**
 * Decide the next question.
 * Phase 1 (diagnostic): one unused question per competency, easiest available.
 * Phase 2 (adaptive): target the least-confident competency; difficulty from
 * its adaptive state. Falls back to any unused question if bank is small.
 */
export function selectNextQuestion(
  a: Assessment,
  bank: Question[]
): { question: Question; explanation: AdaptiveExplanation } | null {
  const unused = (competency: CompetencyCode, difficulty?: Difficulty) =>
    bank
      .filter(
        (q) =>
          q.active &&
          q.competency === competency &&
          !a.askedQuestionIds.includes(q.id) &&
          (difficulty === undefined || q.difficulty === difficulty)
      )
      .sort((x, y) => x.difficulty - y.difficulty);

  const codes = COMPETENCIES.map((c) => c.code) as CompetencyCode[];

  // Phase 1: diagnostic — one per competency
  for (const code of codes) {
    if (a.competencyState[code].asked === 0) {
      const pool = unused(code);
      if (pool.length > 0) {
        return {
          question: pool[0],
          explanation: {
            selectedCompetency: code,
            selectedDifficulty: pool[0].difficulty,
            reason: 'Diagnostic phase — first question for this competency.',
            confidence: overallConfidence(a),
          },
        };
      }
    }
  }

  // Phase 2: adaptive — least-confident competency first
  const ranked = codes
    .map((code) => ({ code, conf: confidenceOf(a.competencyState[code]), est: a.competencyState[code].estimate }))
    .sort((x, y) => x.conf - y.conf || x.est - y.est);

  for (const { code } of ranked) {
    const st = a.competencyState[code];
    let pool = unused(code, st.difficulty);
    if (pool.length === 0) pool = unused(code); // nearest available difficulty
    if (pool.length > 0) {
      const pick = pool.reduce((best, q) =>
        Math.abs(q.difficulty - st.difficulty) < Math.abs(best.difficulty - st.difficulty) ? q : best
      );
      return {
        question: pick,
        explanation: {
          selectedCompetency: code,
          selectedDifficulty: pick.difficulty,
          reason: `Adaptive selection — lowest-confidence competency (${code}), targeting difficulty ${st.difficulty}.`,
          confidence: overallConfidence(a),
        },
      };
    }
  }
  return null;
}

/**
 * Update adaptive state after an answer.
 * Score model: correctness × difficulty weight × response quality.
 * Objective: correct = 100, wrong = 0, quality from response time.
 * Open-ended: AI rubric score 0–100.
 */
export function recordAnswer(a: Assessment, rec: AnswerRecord): void {
  const st = a.competencyState[rec.competency];
  const difficultyWeight = 0.5 + rec.difficultyAtSelection * 0.5; // d1=1.0, d2=1.5, d3=2.0

  // response quality: fast correct answers earn a small bonus, slow ones slightly discounted
  const seconds = rec.responseTimeMs / 1000;
  const timeQuality = seconds < 10 ? 1 : seconds > 90 ? 0.85 : 1;

  const rawScore = rec.isCorrect === null ? rec.aiScore : rec.isCorrect ? 100 : 0;
  const weighted = Math.min(100, rawScore * difficultyWeight * timeQuality);

  st.asked += 1;
  if (rec.isCorrect === true) st.correct += 1;
  st.totalScore += weighted;
  st.maxScore += 100 * difficultyWeight * timeQuality;
  st.estimate = Math.round(st.maxScore > 0 ? (st.totalScore / st.maxScore) * 100 : 50);

  // difficulty rules
  if (rec.isCorrect === true && rec.aiScore >= 80) {
    st.difficulty = clamp(st.difficulty + 1);
  } else if (rec.isCorrect === false) {
    st.difficulty = clamp(st.difficulty - 1);
  }
  // weak-but-correct: keep difficulty

  a.askedQuestionIds.push(rec.questionId);
  a.answers.push(rec);
}

/** weakest competencies by objective estimate (for dialogue/practical targeting) */
export function weakestCompetencies(a: Assessment, count: number): CompetencyCode[] {
  return (COMPETENCIES.map((c) => c.code) as CompetencyCode[])
    .map((code) => ({ code, est: a.competencyState[code].estimate }))
    .sort((x, y) => x.est - y.est)
    .slice(0, count)
    .map((x) => x.code);
}
