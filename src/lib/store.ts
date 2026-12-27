import type { Assessment, Question, User } from '@/types';
import { QUESTION_BANK } from '@/data/content';

// ── localStorage-backed persistence layer (simulates the API server) ──────

const KEYS = {
  users: 'asq_users',
  session: 'asq_session',
  questions: 'asq_questions',
  assessments: 'asq_assessments',
  subjects: 'asq_subjects',
  classes: 'asq_classes',
  materials: 'asq_materials',
  genQuestions: 'asq_gen_questions',
  assignments: 'asq_assignments',
  submissions: 'asq_submissions',
  mistakes: 'asq_mistakes',
  mastery: 'asq_mastery',
  tutorSessions: 'asq_tutor_sessions',
  achievements: 'asq_achievements',
  xpLog: 'asq_xp_log',
  activity: 'asq_activity',
  notifications: 'asq_notifications',
  pathProgress: 'asq_path_progress',
  posts: 'asq_posts',
  enrollments: 'asq_enrollments',
  lessonDone: 'asq_lesson_done',
  certificates: 'asq_certificates',
  customCourses: 'asq_custom_courses',
  lessonTime: 'asq_lesson_time',
  quizAttempts: 'asq_quiz_attempts',
  labSaves: 'asq_lab_saves',
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

// tiny non-cryptographic hash — fine for a local demo (real app: bcrypt/argon2)
export function hashPassword(pw: string): string {
  let h = 5381;
  for (let i = 0; i < pw.length; i++) h = ((h << 5) + h + pw.charCodeAt(i)) >>> 0;
  return 'h' + h.toString(36);
}

export const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const store = {
  // users
  listUsers: () => read<User[]>(KEYS.users, []),
  saveUsers: (users: User[]) => write(KEYS.users, users),

  // session
  getSession: (): string | null => read<string | null>(KEYS.session, null),
  setSession: (userId: string | null) =>
    write(KEYS.session, userId),

  // question bank
  listQuestions: (): Question[] => read<Question[]>(KEYS.questions, QUESTION_BANK),
  saveQuestions: (qs: Question[]) => write(KEYS.questions, qs),
  resetQuestions: () => {
    localStorage.removeItem(KEYS.questions);
  },

  // assessments
  listAssessments: (): Assessment[] => read<Assessment[]>(KEYS.assessments, []),
  saveAssessments: (a: Assessment[]) => write(KEYS.assessments, a),
};

// generic typed accessors for the 2.0 platform entities
export function listKey<T>(key: keyof typeof KEYS): T[] {
  return read<T[]>(KEYS[key], []);
}
export function saveKey<T>(key: keyof typeof KEYS, items: T[]) {
  write(KEYS[key], items);
}

export function currentUser(): User | null {
  const id = store.getSession();
  if (!id) return null;
  return store.listUsers().find((u) => u.id === id) ?? null;
}
