// ── learning analytics (V4): time on task, lesson opens, quiz attempts ───────
// Records are small localStorage-backed rows keyed per user. The player
// reports opens/seconds; quiz answers report correctness. ProgressPage and
// CourseDetails render summaries; nothing here blocks learning flows.

import { listKey, saveKey } from '@/lib/store';

export interface LessonTime {
  userId: string;
  courseId: string;
  lessonId: string;
  seconds: number;
  openedAt: string; // first open timestamp
  opens: number;
}

export interface QuizAttempt {
  userId: string;
  courseId: string;
  lessonId: string;
  correct: boolean;
  at: string;
}

const timeKey = (userId: string, courseId: string, lessonId: string) =>
  `${userId}::${courseId}::${lessonId}`;

export function recordLessonOpen(userId: string, courseId: string, lessonId: string) {
  const all = listKey<LessonTime>('lessonTime');
  const k = timeKey(userId, courseId, lessonId);
  const i = all.findIndex((r) => timeKey(r.userId, r.courseId, r.lessonId) === k);
  if (i >= 0) {
    all[i] = { ...all[i], opens: all[i].opens + 1 };
  } else {
    all.push({ userId, courseId, lessonId, seconds: 0, openedAt: new Date().toISOString(), opens: 1 });
  }
  saveKey<LessonTime>('lessonTime', all);
}

export function addLessonSeconds(userId: string, courseId: string, lessonId: string, seconds: number) {
  if (seconds <= 0) return;
  const all = listKey<LessonTime>('lessonTime');
  const k = timeKey(userId, courseId, lessonId);
  const i = all.findIndex((r) => timeKey(r.userId, r.courseId, r.lessonId) === k);
  if (i >= 0) {
    all[i] = { ...all[i], seconds: all[i].seconds + seconds };
    saveKey<LessonTime>('lessonTime', all);
  }
}

export function recordQuizAttempt(
  userId: string,
  courseId: string,
  lessonId: string,
  correct: boolean,
) {
  const all = listKey<QuizAttempt>('quizAttempts');
  saveKey<QuizAttempt>('quizAttempts', [
    ...all,
    { userId, courseId, lessonId, correct, at: new Date().toISOString() },
  ]);
}

export function timeForCourse(userId: string, courseId: string): number {
  return listKey<LessonTime>('lessonTime')
    .filter((r) => r.userId === userId && r.courseId === courseId)
    .reduce((s, r) => s + r.seconds, 0);
}

export function totalTimeForUser(userId: string): number {
  return listKey<LessonTime>('lessonTime')
    .filter((r) => r.userId === userId)
    .reduce((s, r) => s + r.seconds, 0);
}

/** per-course quiz accuracy + weakest lessons (most wrong attempts) */
export function quizStatsForCourse(userId: string, courseId: string) {
  const rows = listKey<QuizAttempt>('quizAttempts').filter(
    (r) => r.userId === userId && r.courseId === courseId,
  );
  const wrong: Record<string, number> = {};
  let correct = 0;
  for (const r of rows) {
    if (r.correct) correct++;
    else wrong[r.lessonId] = (wrong[r.lessonId] ?? 0) + 1;
  }
  const weakest = Object.entries(wrong)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([lessonId, count]) => ({ lessonId, count }));
  return {
    attempts: rows.length,
    correct,
    accuracy: rows.length ? Math.round((correct / rows.length) * 100) : null,
    weakest,
  };
}
