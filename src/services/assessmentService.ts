import type {
  Assessment,
  AnswerRecord,
  CompetencyCode,
  DialogueTurn,
  Question,
} from '@/types';
import { COMPETENCIES } from '@/data/content';
import { store, uid } from '@/lib/store';
import {
  confidenceOf,
  initialCompetencyState,
  recordAnswer,
  shouldStop,
  weakestCompetencies,
} from './adaptiveEngine';
import { computeScores, evaluatePractical, generateReport, gradeOpenEnded } from './aiServices';
import { PRACTICAL_TASKS, DIALOGUE_SCRIPTS } from '@/data/content';

// ── assessment lifecycle service ───────────────────────────────────────────

export function createAssessment(userId: string): Assessment {
  const a: Assessment = {
    id: uid(),
    userId,
    status: 'OBJECTIVE',
    startedAt: new Date().toISOString(),
    competencyState: initialCompetencyState(),
    askedQuestionIds: [],
    answers: [],
    minQuestions: 18,
    maxQuestions: 30,
    confidenceThreshold: 85,
  };
  persist(a);
  return a;
}

export function getAssessment(id: string): Assessment | null {
  return store.listAssessments().find((x) => x.id === id) ?? null;
}

export function persist(a: Assessment) {
  const all = store.listAssessments();
  const i = all.findIndex((x) => x.id === a.id);
  if (i >= 0) all[i] = a;
  else all.push(a);
  store.saveAssessments(all);
}

/** grade an answer server-side (the client only sends the raw answer) */
export function gradeAnswer(question: Question, userAnswer: AnswerRecord['userAnswer']) {
  if (question.type === 'OPEN_ENDED') {
    const text = String(userAnswer ?? '');
    const r = gradeOpenEnded(question.question, question.rubric ?? [], text);
    return { isCorrect: r.score >= 60, aiScore: r.score };
  }
  if (question.type === 'MULTIPLE_CHOICE') {
    const given = (userAnswer as number[]).slice().sort().join(',');
    const want = (question.correctAnswer as number[]).slice().sort().join(',');
    return { isCorrect: given === want, aiScore: given === want ? 100 : 0 };
  }
  return {
    isCorrect: userAnswer === question.correctAnswer,
    aiScore: userAnswer === question.correctAnswer ? 100 : 0,
  };
}

export function submitAnswer(
  a: Assessment,
  question: Question,
  userAnswer: AnswerRecord['userAnswer'],
  responseTimeMs: number
): Assessment {
  if (a.status !== 'OBJECTIVE') throw new Error('Assessment is not in objective phase');
  if (a.askedQuestionIds.includes(question.id)) throw new Error('Question already answered');
  const g = gradeAnswer(question, userAnswer);
  const rec: AnswerRecord = {
    questionId: question.id,
    competency: question.competency,
    difficultyAtSelection: question.difficulty,
    userAnswer,
    isCorrect: g.isCorrect,
    aiScore: g.aiScore,
    responseTimeMs,
    answeredAt: new Date().toISOString(),
  };
  recordAnswer(a, rec);
  if (shouldStop(a)) a.status = 'DIALOGUE';
  persist(a);
  return a;
}

export function objectiveEstimate(a: Assessment, code: CompetencyCode): number {
  return a.competencyState[code].estimate;
}

// ── dialogue phase: target the two weakest competencies ────────────────────
export function dialogueTargets(a: Assessment): CompetencyCode[] {
  return weakestCompetencies(a, 2);
}

export function dialogueScript(code: CompetencyCode) {
  return DIALOGUE_SCRIPTS.find((s) => s.competency === code)!;
}

export function finishDialogue(
  a: Assessment,
  results: { competency: CompetencyCode; score: number; turns: DialogueTurn[] }[]
): Assessment {
  a.dialogues = results;
  a.status = 'PRACTICAL';
  persist(a);
  return a;
}

// ── practical phase: one task for the single weakest competency ────────────
export function practicalTarget(a: Assessment): CompetencyCode {
  return weakestCompetencies(a, 1)[0];
}

export function practicalTaskFor(code: CompetencyCode) {
  return PRACTICAL_TASKS.find((t) => t.competency === code)!;
}

export function submitPractical(a: Assessment, taskId: string, submission: string): Assessment {
  const task = PRACTICAL_TASKS.find((t) => t.id === taskId)!;
  a.practical = evaluatePractical(task, submission);
  a.status = 'COMPLETED';
  a.completedAt = new Date().toISOString();
  finalize(a);
  persist(a);
  return a;
}

// ── final scoring + report ─────────────────────────────────────────────────
function finalize(a: Assessment) {
  const objective = {} as Record<CompetencyCode, number>;
  for (const c of COMPETENCIES) objective[c.code] = objectiveEstimate(a, c.code);

  const dialogues: Partial<Record<CompetencyCode, number>> = {};
  for (const d of a.dialogues ?? []) {
    dialogues[d.competency] = d.score;
  }
  const practical: Partial<Record<CompetencyCode, number>> = a.practical
    ? { [a.practical.competency]: a.practical.aiScore }
    : {};

  const scores = computeScores({ objective, dialogue: dialogues, practical });
  for (const c of COMPETENCIES) scores.perCompetency[c.code].confidence = confidenceOf(a.competencyState[c.code]);

  const evidence = `${a.answers.length} adaptive questions, ${a.dialogues?.length ?? 0} dialogue assessment(s), 1 practical task`;
  a.scores = scores;
  a.report = generateReport(scores, evidence);
}

export function userAssessments(userId: string): Assessment[] {
  return store
    .listAssessments()
    .filter((a) => a.userId === userId && a.status === 'COMPLETED')
    .sort((x, y) => (x.completedAt! < y.completedAt! ? 1 : -1));
}
