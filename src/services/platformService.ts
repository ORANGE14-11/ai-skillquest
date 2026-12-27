import type {
  AchievementCode,
  Assignment,
  AssignmentSubmission,
  ClassRoom,
  GeneratedQuestion,
  Material,
  Mistake,
  Subject,
  TopicMastery,
  TutorSession,
} from '@/types';
import { listKey, saveKey, uid, store } from '@/lib/store';
import { DEMO_MATERIAL, extractTopics } from './contentAI';
import type { User } from '@/types';

// ── platform service layer (2.0) ───────────────────────────────────────────

export const subjects = {
  list: () => listKey<Subject>('subjects'),
  save: (x: Subject[]) => saveKey('subjects', x),
  create: (name: string, description: string, icon: string, createdBy: string): Subject => {
    const s: Subject = {
      id: uid(), name, description, icon, createdBy, createdAt: new Date().toISOString(),
    };
    subjects.save([...subjects.list(), s]);
    return s;
  },
};

export const classes = {
  list: () => listKey<ClassRoom>('classes'),
  save: (x: ClassRoom[]) => saveKey('classes', x),
  byTeacher: (teacherId: string) => classes.list().filter((c) => c.teacherId === teacherId),
  byStudent: (studentId: string) => {
    const memberships = classMembers.list().filter((m) => m.studentId === studentId);
    const all = classes.list();
    return memberships.map((m) => all.find((c) => c.id === m.classId)!).filter(Boolean);
  },
  create: (subjectId: string, teacherId: string, name: string, description: string): ClassRoom => {
    const c: ClassRoom = {
      id: uid(), subjectId, teacherId, name, description,
      joinCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
      createdAt: new Date().toISOString(),
    };
    classes.save([...classes.list(), c]);
    return c;
  },
  findByCode: (code: string) =>
    classes.list().find((c) => c.joinCode === code.toUpperCase()) ?? null,
};

export const classMembers = {
  list: () => classMembersSvc.list(),
  save: (x: { id: string; classId: string; studentId: string; joinedAt: string }[]) => classMembersSvc.save(x),
  join: (classId: string, studentId: string) => classMembersSvc.join(classId, studentId),
  studentsOf: (classId: string) => classMembersSvc.studentsOf(classId),
  isMember: (classId: string, studentId: string) => classMembersSvc.isMember(classId, studentId),
};

export const materials = {
  list: () => listKey<Material>('materials'),
  save: (x: Material[]) => saveKey('materials', x),
  byClass: (classId: string) => materials.list().filter((m) => m.classId === classId),
  create: (
    classId: string,
    subjectId: string,
    title: string,
    fileName: string,
    fileType: string,
    content: string,
    ownerId?: string
  ): Material => {
    const m: Material = {
      id: uid(), classId, subjectId, title, fileName, fileType,
      content,
      topics: content.trim().length > 80 ? extractTopics(content, 6) : [],
      createdAt: new Date().toISOString(),
    };
    if (ownerId) m.ownerId = ownerId;
    materials.save([...materials.list(), m]);
    return m;
  },
  personal: (ownerId: string) =>
    materials.list().filter((m) => m.classId === '__personal__' && m.ownerId === ownerId),
};

export const genQuestions = {
  list: () => listKey<GeneratedQuestion>('genQuestions'),
  save: (x: GeneratedQuestion[]) => saveKey('genQuestions', x),
  byClass: (classId: string) => genQuestions.list().filter((q) => q.classId === classId),
  acceptedForClass: (classId: string) =>
    genQuestions.list().filter((q) => q.classId === classId && q.status === 'ACCEPTED'),
};

export const assignments = {
  list: () => listKey<Assignment>('assignments'),
  save: (x: Assignment[]) => saveKey('assignments', x),
  byClass: (classId: string) => assignments.list().filter((a) => a.classId === classId),
  create: (
    classId: string, title: string, description: string,
    questionIds: string[], deadline: string, timeLimitMin: number
  ): Assignment => {
    const a: Assignment = {
      id: uid(), classId, title, description, questionIds, deadline, timeLimitMin,
      createdAt: new Date().toISOString(),
    };
    assignments.save([...assignments.list(), a]);
    return a;
  },
};

export const submissions = {
  list: () => listKey<AssignmentSubmission>('submissions'),
  save: (x: AssignmentSubmission[]) => saveKey('submissions', x),
  byAssignment: (assignmentId: string) =>
    submissions.list().filter((s) => s.assignmentId === assignmentId),
  byStudent: (studentId: string) =>
    submissions.list().filter((s) => s.studentId === studentId),
  myForAssignment: (assignmentId: string, studentId: string) =>
    submissions.list().find((s) => s.assignmentId === assignmentId && s.studentId === studentId) ?? null,
};

export const mistakes = {
  list: () => listKey<Mistake>('mistakes'),
  save: (x: Mistake[]) => saveKey('mistakes', x),
  byStudent: (studentId: string) => mistakes.list().filter((m) => m.studentId === studentId),
  add: (m: Omit<Mistake, 'id' | 'resolved' | 'createdAt'>) => {
    const rec: Mistake = {
      ...m, id: uid(), resolved: false, createdAt: new Date().toISOString(),
    };
    mistakes.save([...mistakes.list(), rec]);
    return rec;
  },
  resolve: (id: string) =>
    mistakes.save(mistakes.list().map((m) => (m.id === id ? { ...m, resolved: true } : m))),
};

export const mastery = {
  list: () => listKey<TopicMastery>('mastery'),
  save: (x: TopicMastery[]) => saveKey('mastery', x),
  record: (studentId: string, classId: string, topic: string, correct: boolean) => {
    const all = mastery.list();
    const i = all.findIndex(
      (m) => m.studentId === studentId && m.classId === classId && m.topic === topic
    );
    if (i >= 0) {
      const m = all[i];
      m.attempts += 1;
      if (correct) m.correct += 1;
      m.mastery = Math.round((m.correct / m.attempts) * 100);
      m.lastUpdated = new Date().toISOString();
      all[i] = m;
    } else {
      all.push({
        studentId, classId, topic,
        attempts: 1, correct: correct ? 1 : 0,
        mastery: correct ? 100 : 0,
        lastUpdated: new Date().toISOString(),
      });
    }
    mastery.save(all);
  },
  forStudent: (studentId: string, classId?: string) =>
    mastery.list().filter((m) => m.studentId === studentId && (!classId || m.classId === classId)),
};

export const tutorSessions = {
  list: () => listKey<TutorSession>('tutorSessions'),
  save: (x: TutorSession[]) => saveKey('tutorSessions', x),
  upsert: (s: TutorSession) => {
    const all = tutorSessions.list();
    const i = all.findIndex((x) => x.id === s.id);
    if (i >= 0) all[i] = s;
    else all.push(s);
    tutorSessions.save(all);
  },
  get: (id: string) => tutorSessions.list().find((s) => s.id === id) ?? null,
};

// ── class membership (join codes) ──────────────────────────────────────────
// NOTE: class_members get their own storage key handled via generic helpers.
export const classMembersSvc = {
  KEY: 'asq_class_members',
  list: (): { id: string; classId: string; studentId: string; joinedAt: string }[] => {
    try {
      return JSON.parse(localStorage.getItem(classMembersSvc.KEY) ?? '[]');
    } catch {
      return [];
    }
  },
  save: (x: { id: string; classId: string; studentId: string; joinedAt: string }[]) =>
    localStorage.setItem(classMembersSvc.KEY, JSON.stringify(x)),
  join: (classId: string, studentId: string): string | null => {
    const all = classMembersSvc.list();
    if (all.some((m) => m.classId === classId && m.studentId === studentId))
      return 'You have already joined this class.';
    classMembersSvc.save([
      ...all,
      { id: uid(), classId, studentId, joinedAt: new Date().toISOString() },
    ]);
    return null;
  },
  studentsOf: (classId: string): User[] => {
    const ids = classMembersSvc.list().filter((m) => m.classId === classId).map((m) => m.studentId);
    return store.listUsers().filter((u) => ids.includes(u.id));
  },
  isMember: (classId: string, studentId: string) =>
    classMembersSvc.list().some((m) => m.classId === classId && m.studentId === studentId),
};

/** class list for a student uses membership records */
export const studentClasses = (studentId: string): ClassRoom[] => {
  const ids = classMembersSvc.list().filter((m) => m.studentId === studentId).map((m) => m.classId);
  return classes.list().filter((c) => ids.includes(c.id));
};

// ── achievements ───────────────────────────────────────────────────────────
export function unlockedAchievements(userId: string): AchievementCode[] {
  try {
    const raw = JSON.parse(localStorage.getItem('asq_achievements') ?? '{}');
    return (raw[userId] ?? []) as AchievementCode[];
  } catch {
    return [];
  }
}

export function unlock(userId: string, code: AchievementCode): boolean {
  const raw = JSON.parse(localStorage.getItem('asq_achievements') ?? '{}');
  const cur: AchievementCode[] = raw[userId] ?? [];
  if (cur.includes(code)) return false;
  raw[userId] = [...cur, code];
  localStorage.setItem('asq_achievements', JSON.stringify(raw));
  return true;
}

/** recompute achievements from current data; returns newly unlocked codes */
export function evaluateAchievements(userId: string): AchievementCode[] {
  const fresh: AchievementCode[] = [];
  const done = store
    .listAssessments()
    .filter((a) => a.userId === userId && a.status === 'COMPLETED');
  const answered = store
    .listAssessments()
    .filter((a) => a.userId === userId)
    .reduce((s, a) => s + a.answers.length, 0);
  const subs = submissions.byStudent(userId);
  const tutorMsgs = tutorSessions
    .list()
    .filter((s) => s.userId === userId)
    .reduce((s, x) => s + x.messages.filter((m) => m.role === 'USER').length, 0);
  const resolvedAny = mistakes.byStudent(userId).some((m) => m.resolved);

  const checks: [AchievementCode, boolean][] = [
    ['FIRST_ASSESSMENT', done.length >= 1],
    ['TEN_QUESTIONS', answered >= 10],
    ['FIRST_QUIZ', subs.length >= 1],
    ['FIRST_RESOLVE', resolvedAny],
    ['DIALOGUER', done.some((a) => (a.dialogues?.length ?? 0) > 0)],
    ['TUTOR_USER', tutorMsgs >= 5],
  ];
  for (const [code, ok] of checks) if (ok && unlock(userId, code)) fresh.push(code);
  return fresh;
}

// ── demo class bootstrap ───────────────────────────────────────────────────
export function createDemoClass(teacherId: string): ClassRoom {
  const subject = subjects.create(
    'Computer Science',
    'Core CS topics: operating systems, algorithms, programming.',
    '📘',
    teacherId
  );
  const cls = classes.create(subject.id, teacherId, 'CS 2026 · Operating Systems', 'Demo class with an AI-analyzed chapter on processes and scheduling.');
  materials.create(cls.id, subject.id, DEMO_MATERIAL.title, DEMO_MATERIAL.fileName, DEMO_MATERIAL.fileType, DEMO_MATERIAL.content);
  return cls;
}
