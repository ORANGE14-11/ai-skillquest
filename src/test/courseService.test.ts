import { describe, expect, it } from 'vitest';
import { completeLesson, enroll, isEnrolled, isLessonDone, progressFor } from '@/services/courseService';
import { getCourse } from '@/services/courseService';

describe('course enrollment and completion persistence', () => {
  it('enrolls idempotently and preserves the resume lesson', () => {
    const course = getCourse('python-zero');
    expect(course).toBeDefined();
    const first = enroll('student-test', course!.id);
    const second = enroll('student-test', course!.id);
    expect(second.id).toBe(first.id);
    expect(isEnrolled('student-test', course!.id)).toBe(true);
    expect(first.lastLessonId).toBe(course!.modules[0].lessons[0].id);
  });

  it('records completion once and calculates real progress', () => {
    const course = getCourse('python-zero')!;
    const lessonId = course.modules[0].lessons[0].id;
    enroll('student-test', course.id);
    const first = completeLesson('student-test', course, lessonId);
    const second = completeLesson('student-test', course, lessonId);
    expect(first.alreadyDone).toBe(false);
    expect(second.alreadyDone).toBe(true);
    expect(isLessonDone('student-test', course.id, lessonId)).toBe(true);
    const progress = progressFor('student-test', course);
    expect(progress.done).toBe(1);
    expect(progress.pct).toBe(Math.round(100 / progress.total));
  });
});
