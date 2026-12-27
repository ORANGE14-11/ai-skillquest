import type { Course, Lesson } from '@/data/courses';
import { apiRequest, hasServerSession } from './apiClient';

export type SyncResult = 'SYNCED' | 'OFFLINE' | 'ERROR';

async function sync(work: () => Promise<unknown>): Promise<SyncResult> {
  if (!hasServerSession()) return 'OFFLINE';
  try {
    await work();
    return 'SYNCED';
  } catch (error) {
    console.warn('SkillQuest server sync failed; local data was preserved.', error);
    return 'ERROR';
  }
}

export function syncEnrollment(courseId: string) {
  return sync(() => apiRequest(`/courses/${encodeURIComponent(courseId)}/enroll`, { method: 'POST' }));
}

export function syncLessonCompletion(lessonId: string) {
  return sync(() => apiRequest(`/lessons/${encodeURIComponent(lessonId)}/complete`, { method: 'POST' }));
}

export function syncQuizResult(courseId: string, lessonId: string, correct: boolean) {
  return sync(() => apiRequest('/me/quiz-results', { method: 'POST', body: { courseId, lessonId, correct } }));
}

export function syncExerciseAttempt(input: { exerciseId: string; code: string; passed: boolean; testsPassed: number; totalTests: number }) {
  return sync(() => apiRequest('/me/exercise-attempts', { method: 'POST', body: input }));
}

function coursePayload(course: Course) {
  return {
    id: course.id,
    title: course.title,
    tagline: course.tagline,
    description: course.description,
    level: course.level,
    published: course.published,
  };
}

export function createServerCourse(course: Course) {
  return sync(() => apiRequest('/courses', { method: 'POST', body: coursePayload(course) }));
}

export function updateServerCourse(course: Course) {
  return sync(() => apiRequest(`/courses/${encodeURIComponent(course.id)}`, { method: 'PUT', body: coursePayload(course) }));
}

function lessonPayload(lesson: Lesson) {
  const quiz = lesson.quiz
    ? `\n\nQuiz: ${lesson.quiz.question}\n${lesson.quiz.options.map((option, index) => `${index + 1}. ${option}`).join('\n')}\nCorrect option: ${lesson.quiz.correct + 1}\nExplanation: ${lesson.quiz.explanation}`
    : '';
  const code = lesson.code ? `\n\n\`\`\`${lesson.code.lang}\n${lesson.code.snippet}\n\`\`\`` : '';
  return {
    id: lesson.id,
    title: lesson.title,
    type: lesson.type,
    minutes: lesson.minutes,
    content: `${(lesson.content ?? []).join('\n\n')}${code}${quiz}`,
  };
}

export function createServerLesson(courseId: string, moduleId: string, lesson: Lesson) {
  return sync(() => apiRequest(`/courses/${encodeURIComponent(courseId)}/lessons`, {
    method: 'POST', body: { ...lessonPayload(lesson), moduleId },
  }));
}

export function deleteServerLesson(courseId: string, lessonId: string) {
  return sync(() => apiRequest(`/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}`, { method: 'DELETE' }));
}

export function uploadKnowledgeDocument(courseId: string, title: string, file: File) {
  return sync(() => {
    const form = new FormData();
    form.append('title', title);
    form.append('file', file);
    return apiRequest(`/teacher/courses/${encodeURIComponent(courseId)}/documents/upload`, { method: 'POST', form });
  });
}

export interface ServerAssignment {
  id: number;
  classId: string;
  title: string;
  description: string;
  questionIds: string[];
  deadline: string;
  timeLimitMin: number;
  teacherName: string;
  createdAt: string;
}

export function createServerAssignment(input: { classId: string; title: string; description: string; questionIds: string[]; deadline: string; timeLimitMin: number }) {
  return apiRequest<ServerAssignment>('/assignments', { method: 'POST', body: input });
}

export function listServerAssignments(classId: string) {
  return apiRequest<ServerAssignment[]>(`/assignments?classId=${encodeURIComponent(classId)}`);
}

export function submitServerAssignment(assignmentId: string, answers: unknown, score: number) {
  return apiRequest(`/assignments/${encodeURIComponent(assignmentId)}/submissions`, {
    method: 'POST', body: { answersJson: JSON.stringify(answers), score },
  });
}

export interface RagSource {
  documentId: number;
  documentTitle: string;
  sourceFile: string;
  section: string;
  chunkIndex: number;
  score: number;
}

export interface RagAnswer {
  answer: string | null;
  mode: 'AI_GROUNDED' | 'RETRIEVAL_ONLY' | 'NO_MATCH';
  grounded: boolean;
  notice: string | null;
  sources: RagSource[];
  embeddingProvider: string;
}

export function askCourseRag(question: string, courseId: string) {
  return apiRequest<RagAnswer>('/ai/rag/ask', { method: 'POST', body: { question, courseId, topK: 4 } });
}

export function askGeneralTutor(question: string) {
  return apiRequest<{ conversationId: number; answer: string; mode: string }>('/ai/chat', { method: 'POST', body: { question } });
}

export interface AiStatus {
  liveAiConfigured: boolean;
  ragEnabled: boolean;
  embeddingProvider: 'REMOTE_API' | 'LOCAL_HASHED_NGRAM';
}

export function getAiStatus() {
  return apiRequest<AiStatus>('/ai/status');
}
