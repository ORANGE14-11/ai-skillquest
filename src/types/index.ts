// ── AI SkillQuest domain model ─────────────────────────────────────────────

export type CompetencyCode =
  | 'AI_BASIC'
  | 'PROMPT'
  | 'TOOLS'
  | 'EVALUATION'
  | 'COLLAB'
  | 'ETHICS';

export interface Competency {
  code: CompetencyCode;
  name: string;
  shortName: string;
  description: string;
  color: string;
}

export type QuestionType =
  | 'SINGLE_CHOICE'
  | 'MULTIPLE_CHOICE'
  | 'TRUE_FALSE'
  | 'OPEN_ENDED';

export type Difficulty = 1 | 2 | 3; // 1 Basic, 2 Intermediate, 3 Advanced

export interface Question {
  id: string;
  competency: CompetencyCode;
  difficulty: Difficulty;
  type: QuestionType;
  question: string;
  options?: string[];
  /** index (SINGLE_CHOICE/TRUE_FALSE) or indices (MULTIPLE_CHOICE) */
  correctAnswer: number | number[];
  explanation: string;
  /** keywords / concepts a good open-ended answer should contain */
  rubric?: string[];
  active: boolean;
}

export type UserRole = 'LEARNER' | 'ADMIN' | 'TEACHER';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  goal: string;
  bio?: string;
  /** data-URL avatar (resized client-side) */
  avatar?: string;
  createdAt: string;
}

export type AssessmentStatus =
  | 'OBJECTIVE'
  | 'DIALOGUE'
  | 'PRACTICAL'
  | 'COMPLETED';

export interface AnswerRecord {
  questionId: string;
  competency: CompetencyCode;
  difficultyAtSelection: Difficulty;
  userAnswer: string | number | number[] | null;
  isCorrect: boolean | null; // null = AI/open-ended pending, resolved immediately by grader
  aiScore: number; // 0–100
  responseTimeMs: number;
  answeredAt: string;
}

export interface AdaptiveExplanation {
  selectedCompetency: CompetencyCode;
  selectedDifficulty: Difficulty;
  reason: string;
  confidence: number;
}

export interface Assessment {
  id: string;
  userId: string;
  status: AssessmentStatus;
  startedAt: string;
  completedAt?: string;
  /** per-competency adaptive state */
  competencyState: Record<
    CompetencyCode,
    {
      estimate: number; // 0–100 running estimate, starts at 50
      difficulty: Difficulty;
      asked: number;
      correct: number;
      totalScore: number; // sum of weighted scores
      maxScore: number;
    }
  >;
  askedQuestionIds: string[];
  answers: AnswerRecord[];
  minQuestions: number;
  maxQuestions: number;
  confidenceThreshold: number;
  /** dialogue results for the targeted competencies */
  dialogues?: { competency: CompetencyCode; score: number; turns: DialogueTurn[] }[];
  practical?: PracticalResult;
  scores?: CompetencyScores;
  report?: Report;
}

export interface DialogueTurn {
  role: 'AI' | 'USER';
  text: string;
  score?: number;
  feedback?: string;
}

export interface DialogueResult {
  competency: CompetencyCode;
  turns: DialogueTurn[];
  score: number; // 0–100
}

export interface PracticalTask {
  id: string;
  competency: CompetencyCode;
  title: string;
  scenario: string;
  instructions: string[];
  expectedElements: string[];
  difficulty: Difficulty;
}

export interface PracticalResult {
  taskId: string;
  competency: CompetencyCode;
  submission: string;
  aiScore: number;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
}

export interface CompetencyScores {
  perCompetency: Record<
    CompetencyCode,
    {
      objective: number;
      dialogue: number;
      practical: number;
      final: number;
      confidence: number;
    }
  >;
  overall: number;
  level: string;
}

export interface Report {
  overallScore: number;
  level: string;
  summary: string;
  strengths: { competency: CompetencyCode; score: number; note: string }[];
  weaknesses: { competency: CompetencyCode; score: number; note: string }[];
  learningPlan: { week: string; focus: string; activities: string[] }[];
  generatedAt: string;
}

// ── AI SkillQuest 2.0: learning platform model ─────────────────────────────

export interface Subject {
  id: string;
  name: string;
  description: string;
  icon: string;
  createdBy: string;
  createdAt: string;
}

export interface ClassRoom {
  id: string;
  subjectId: string;
  teacherId: string;
  name: string;
  description: string;
  joinCode: string;
  createdAt: string;
}

export interface Material {
  id: string;
  classId: string;
  subjectId: string;
  /** personal uploads live under classId '__personal__' and carry ownerId */
  ownerId?: string;
  title: string;
  fileName: string;
  fileType: string;
  /** extracted plain text (txt/md and pasted content; binaries store metadata only) */
  content: string;
  /** AI-extracted topics */
  topics: string[];
  createdAt: string;
}

export interface GeneratedQuestion {
  id: string;
  materialId: string;
  classId: string;
  topic: string;
  type: 'SINGLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER';
  question: string;
  options?: string[];
  correctAnswer: number | string;
  explanation: string;
  difficulty: 1 | 2 | 3;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  source: 'AI';
  createdAt: string;
}

export interface Assignment {
  id: string;
  classId: string;
  title: string;
  description: string;
  questionIds: string[];
  deadline: string;
  timeLimitMin: number;
  createdAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  classId: string;
  answers: { questionId: string; userAnswer: string | number | null; isCorrect: boolean }[];
  score: number; // 0-100
  submittedAt: string;
}

export interface Mistake {
  id: string;
  studentId: string;
  classId: string;
  topic: string;
  questionId: string;
  questionText: string;
  studentAnswer: string;
  correctAnswer: string;
  explanation: string;
  resolved: boolean;
  createdAt: string;
}

export interface TopicMastery {
  studentId: string;
  classId: string;
  topic: string;
  mastery: number; // 0-100
  attempts: number;
  correct: number;
  lastUpdated: string;
}

export interface ChatMessage {
  role: 'USER' | 'AI';
  text: string;
  createdAt: string;
}

export interface TutorSession {
  id: string;
  userId: string;
  classId: string | null;
  mode: TutorMode;
  messages: ChatMessage[];
  /** Quiz Me mode state */
  quiz?: { questionId: string; answered: boolean } | null;
  createdAt: string;
}

export type TutorMode =
  | 'NORMAL'
  | 'EXPLAIN'
  | 'HINTS'
  | 'SOCRATIC'
  | 'QUIZ_ME'
  | 'STUDY_PLAN';

export const ACHIEVEMENTS = [
  { code: 'FIRST_ASSESSMENT', name: 'First Awakening', desc: 'Complete your first adaptive AI competency assessment', icon: '🏆' },
  { code: 'TEN_QUESTIONS', name: 'Hunter Initiate', desc: 'Answer 10 adaptive questions', icon: '🎯' },
  { code: 'FIRST_QUIZ', name: 'Quest Taker', desc: 'Complete your first class quiz', icon: '📚' },
  { code: 'FIRST_RESOLVE', name: 'Mistake Slayer', desc: 'Resolve your first mistake in the Mistake Center', icon: '⚔️' },
  { code: 'DIALOGUER', name: 'Silver Tongue', desc: 'Finish a dialogue assessment', icon: '💬' },
  { code: 'TUTOR_USER', name: 'Seeker of Knowledge', desc: 'Ask the AI Tutor 5 questions', icon: '🤖' },
] as const;

export type AchievementCode = (typeof ACHIEVEMENTS)[number]['code'];
