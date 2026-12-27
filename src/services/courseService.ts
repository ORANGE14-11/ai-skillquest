import { listKey, saveKey, uid } from '@/lib/store';
import { COURSES, courseLessonsTotal } from '@/data/courses';
import type { Course, Lesson } from '@/data/courses';
import { awardXp, notify, recordActivity } from './gamificationService';

// ── course system service: catalog, enrollment, progress, certificates ─────

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  lastLessonId: string | null;
}

export interface LessonDone {
  userId: string;
  courseId: string;
  lessonId: string;
  doneAt: string;
}

export interface Certificate {
  id: string;
  userId: string;
  courseId: string;
  issuedAt: string;
}

export interface CourseProgress {
  done: number;
  total: number;
  pct: number;
  lastLessonId: string | null;
  completed: boolean;
  enrolled: boolean;
}

const XP_PER_LESSON = 20;
const XP_PER_CERTIFICATE = 200;

/** catalog = built-in courses + teacher-created courses visible to this user */
export function allCourses(userId?: string): Course[] {
  const custom = listKey<Course>('customCourses').filter(
    (c) => c.published || (userId && c.ownerId === userId),
  );
  return [...COURSES, ...custom];
}

export function getCourse(courseId: string, userId?: string): Course | undefined {
  return allCourses(userId).find((c) => c.id === courseId);
}

export function firstLessonId(c: Course): string | null {
  return c.modules[0]?.lessons[0]?.id ?? null;
}

/** enroll idempotently; lastLessonId starts at the first lesson */
export function enroll(userId: string, courseId: string): Enrollment {
  const all = listKey<Enrollment>('enrollments');
  const existing = all.find((e) => e.userId === userId && e.courseId === courseId);
  if (existing) return existing;
  const course = getCourse(courseId, userId);
  const enr: Enrollment = {
    id: uid(),
    userId,
    courseId,
    enrolledAt: new Date().toISOString(),
    lastLessonId: course ? firstLessonId(course) : null,
  };
  saveKey<Enrollment>('enrollments', [...all, enr]);
  if (course) {
    notify(
      userId,
      'RECOMMENDATION',
      `You're enrolled in "${course.title}". Your first lesson is ready!`,
    );
  }
  return enr;
}

export function myEnrollments(userId: string): Enrollment[] {
  return listKey<Enrollment>('enrollments').filter((e) => e.userId === userId);
}

export function isEnrolled(userId: string, courseId: string): boolean {
  return myEnrollments(userId).some((e) => e.courseId === courseId);
}

export function progressFor(userId: string, course: Course): CourseProgress {
  const total = courseLessonsTotal(course);
  const doneIds = new Set(
    listKey<LessonDone>('lessonDone')
      .filter((d) => d.userId === userId && d.courseId === course.id)
      .map((d) => d.lessonId),
  );
  const enr = myEnrollments(userId).find((e) => e.courseId === course.id);
  const done = course.modules.reduce(
    (n, m) => n + m.lessons.filter((l) => doneIds.has(l.id)).length,
    0,
  );
  return {
    done,
    total,
    pct: total ? Math.round((done / total) * 100) : 0,
    lastLessonId: enr?.lastLessonId ?? null,
    completed: total > 0 && done >= total,
    enrolled: !!enr,
  };
}

/** mark a lesson complete: idempotent, tracks resume point, XP, certificate */
export function completeLesson(
  userId: string,
  course: Course,
  lessonId: string,
): { alreadyDone: boolean; courseCompleted: boolean } {
  const all = listKey<LessonDone>('lessonDone');
  const alreadyDone = all.some(
    (d) => d.userId === userId && d.courseId === course.id && d.lessonId === lessonId,
  );
  if (!alreadyDone) {
    saveKey<LessonDone>('lessonDone', [
      ...all,
      { userId, courseId: course.id, lessonId, doneAt: new Date().toISOString() },
    ]);
  }

  // advance the resume pointer to the next incomplete lesson (or null at end)
  const enrs = listKey<Enrollment>('enrollments');
  const enr = enrs.find((e) => e.userId === userId && e.courseId === course.id);
  if (enr) {
    const flat = course.modules.flatMap((m) => m.lessons);
    const doneIds = new Set(
      all
        .filter((d) => d.userId === userId && d.courseId === course.id)
        .map((d) => d.lessonId),
    );
    if (!alreadyDone) doneIds.add(lessonId);
    const next = flat.find((l) => !doneIds.has(l.id));
    enr.lastLessonId = next ? next.id : lessonId;
    saveKey<Enrollment>('enrollments', enrs);
  }

  if (!alreadyDone) {
    awardXp(userId, XP_PER_LESSON, `clesson-${course.id}-${lessonId}`);
    recordActivity(userId, 10);
  }

  const prog = progressFor(userId, course);
  const courseCompleted = prog.completed;
  if (courseCompleted) issueCertificate(userId, course);
  return { alreadyDone, courseCompleted };
}

export function isLessonDone(
  userId: string,
  courseId: string,
  lessonId: string,
): boolean {
  return listKey<LessonDone>('lessonDone').some(
    (d) => d.userId === userId && d.courseId === courseId && d.lessonId === lessonId,
  );
}

function issueCertificate(userId: string, course: Course) {
  const certs = listKey<Certificate>('certificates');
  if (certs.some((c) => c.userId === userId && c.courseId === course.id)) return;
  saveKey<Certificate>('certificates', [
    ...certs,
    { id: uid(), userId, courseId: course.id, issuedAt: new Date().toISOString() },
  ]);
  awardXp(userId, XP_PER_CERTIFICATE, `ccert-${course.id}`);
  notify(
    userId,
    'ACHIEVEMENT',
    `Certificate earned: "${course.title}" — every lesson completed. Congratulations!`,
  );
}

export function certificateFor(
  userId: string,
  courseId: string,
): Certificate | undefined {
  return listKey<Certificate>('certificates').find(
    (c) => c.userId === userId && c.courseId === courseId,
  );
}

export function myCertificates(userId: string): Certificate[] {
  return listKey<Certificate>('certificates').filter((c) => c.userId === userId);
}

/** flat ordered lesson list for the player sidebar */
export function flatLessons(c: Course): Lesson[] {
  return c.modules.flatMap((m) => m.lessons);
}

export function lessonAt(c: Course, lessonId: string): Lesson | undefined {
  return flatLessons(c).find((l) => l.id === lessonId);
}

export function nextLessonId(c: Course, lessonId: string): string | null {
  const flat = flatLessons(c);
  const i = flat.findIndex((l) => l.id === lessonId);
  return i >= 0 && i < flat.length - 1 ? flat[i + 1].id : null;
}

export function prevLessonId(c: Course, lessonId: string): string | null {
  const flat = flatLessons(c);
  const i = flat.findIndex((l) => l.id === lessonId);
  return i > 0 ? flat[i - 1].id : null;
}

// ── teacher CMS ─────────────────────────────────────────────────────────────

export function saveCustomCourse(course: Course) {
  const all = listKey<Course>('customCourses');
  const i = all.findIndex((c) => c.id === course.id);
  if (i >= 0) all[i] = course;
  else all.push(course);
  saveKey<Course>('customCourses', all);
}

export function teacherCourses(ownerId: string): Course[] {
  return listKey<Course>('customCourses').filter((c) => c.ownerId === ownerId);
}
