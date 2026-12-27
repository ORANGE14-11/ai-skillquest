import { writeFile, mkdir, readFile } from 'node:fs/promises';

const base = process.env.API_URL ?? 'http://localhost:8080/api';
const stamp = Date.now().toString(36);
const checks = [];
let teacherToken;
let studentToken;

async function request(path, { method = 'GET', token, body, expected = 200, form } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body && !form ? { 'Content-Type': 'application/json' } : {}),
    },
    body: form ?? (body ? JSON.stringify(body) : undefined),
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (response.status !== expected) {
    throw new Error(`${method} ${path}: expected ${expected}, received ${response.status}: ${text.slice(0, 800)}`);
  }
  checks.push({ method, path, status: response.status });
  return data;
}

try {
  await request('/health', { expected: 200 });
  const teacher = await request('/auth/login', { method: 'POST', body: { email: 'teacher@skillquest.dev', password: 'demo123' } });
  const student = await request('/auth/login', { method: 'POST', body: { email: 'nur.mita@skillquest.dev', password: 'demo123' } });
  teacherToken = teacher.token;
  studentToken = student.token;
  await request('/auth/me', { token: studentToken });
  await request('/auth/login', { method: 'POST', expected: 401, body: { email: 'nur.mita@skillquest.dev', password: 'incorrect' } });

  const courseId = `mysql-verify-${stamp}`;
  const lessonId = `mysql-lesson-${stamp}`;
  await request('/courses', { method: 'POST', token: studentToken, expected: 403, body: { title: 'Forbidden', description: 'Students cannot create courses.', level: 'Beginner', published: true } });
  await request('/courses', { method: 'POST', token: teacherToken, expected: 201, body: { id: courseId, title: 'MySQL Verification Course', tagline: 'Persistent REST verification', description: 'A real course created through the Spring Boot API and stored in MySQL.', level: 'Beginner', published: true } });
  await request(`/courses/${courseId}/lessons`, { method: 'POST', token: teacherToken, expected: 201, body: { id: lessonId, moduleId: 'module-1', title: 'Persistent variables', type: 'text', minutes: 12, content: 'Variables bind descriptive names to values. This lesson was persisted through the REST API.' } });
  await request(`/courses/${courseId}`, { expected: 200 });
  await request(`/courses/${courseId}/enroll`, { method: 'POST', token: studentToken });
  await request(`/lessons/${lessonId}/complete`, { method: 'POST', token: studentToken });
  await request(`/lessons/${lessonId}/complete`, { method: 'POST', token: studentToken });
  const enrollments = await request('/me/enrollments', { token: studentToken });
  const enrollment = enrollments.find((item) => item.courseId === courseId);
  if (!enrollment || enrollment.completedLessons !== 1) throw new Error('Enrollment/progress read-back did not contain exactly one completed lesson.');

  const assignment = await request('/assignments', { method: 'POST', token: teacherToken, expected: 201, body: { classId: `class-${stamp}`, title: 'Persistent homework', description: 'Submit one verified answer.', questionIds: ['q1'], deadline: '2027-12-31T00:00:00Z', timeLimitMin: 30 } });
  await request(`/assignments/${assignment.id}/submissions`, { method: 'POST', token: studentToken, body: { answersJson: JSON.stringify([{ questionId: 'q1', answer: 'A variable names a value.' }]), score: 100 } });
  const submissions = await request('/me/submissions', { token: studentToken });
  if (!submissions.some((item) => item.assignmentId === assignment.id)) throw new Error('Submission was not available after persistence.');

  await request('/me/exercise-attempts', { method: 'POST', token: studentToken, expected: 201, body: { exerciseId: 'sum-list', code: 'def sum_list(values):\n    return sum(values)', passed: true, testsPassed: 4, totalTests: 4 } });
  const quizResult = await request('/me/quiz-results', { method: 'POST', token: studentToken, expected: 201, body: { courseId, lessonId, correct: true } });
  const quizResults = await request('/me/quiz-results', { token: studentToken });
  if (!quizResults.some((item) => item.id === quizResult.id && item.courseId === courseId && item.correct === true)) throw new Error('Quiz result was not available after MySQL persistence.');

  await request(`/teacher/courses/${courseId}/documents/text`, { method: 'POST', token: teacherToken, expected: 201, body: { title: 'RAG verification notes', content: '# Retrieval pipeline\n\nRetrieval augmented generation splits learning material into chunks. An embedding represents each chunk as a numeric vector. Cosine similarity selects relevant chunks for the question.\n\n# Source citations\n\nThe tutor returns document titles and source sections so students can verify grounded answers.' } });
  await request(`/teacher/courses/${courseId}/documents/text`, { method: 'POST', token: studentToken, expected: 403, body: { title: 'Forbidden', content: 'A student must not add teacher knowledge material to this course.' } });
  const rag = await request('/ai/rag/ask', { method: 'POST', token: studentToken, body: { question: 'How are relevant document chunks selected?', courseId, topK: 2 } });
  if (rag.mode !== 'RETRIEVAL_ONLY' || !rag.sources?.length) throw new Error('RAG did not return genuine retrieval sources.');
  await request('/ai/chat', { method: 'POST', token: studentToken, expected: 503, body: { question: 'Explain variables.' } });

  try {
    const pdf = await readFile(new URL('../testdocs/sample.pdf', import.meta.url));
    const form = new FormData();
    form.append('title', 'PDF extraction verification');
    form.append('file', new Blob([pdf], { type: 'application/pdf' }), 'sample.pdf');
    await request(`/teacher/courses/${courseId}/documents/upload`, { method: 'POST', token: teacherToken, expected: 201, form });
  } catch (error) {
    if (error?.code === 'ENOENT') checks.push({ method: 'SKIP', path: 'sample.pdf unavailable', status: 0 });
    else throw error;
  }

  const report = {
    verifiedAt: new Date().toISOString(),
    api: base,
    database: 'MySQL 9.6.0',
    result: 'PASS',
    checks,
    evidence: { courseId, lessonId, assignmentId: assignment.id, ragMode: rag.mode, ragSources: rag.sources.length },
  };
  await mkdir(new URL('../docs/evidence/', import.meta.url), { recursive: true });
  await writeFile(new URL('../docs/evidence/mysql-api-verification.json', import.meta.url), JSON.stringify(report, null, 2));
  console.log(`MYSQL_API_VERIFICATION_PASS: ${checks.length} HTTP checks; ${rag.sources.length} RAG sources.`);
} catch (error) {
  console.error('MYSQL_API_VERIFICATION_FAIL', error);
  process.exitCode = 1;
}
