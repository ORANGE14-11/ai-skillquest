import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
const stamp = Date.now().toString(36);
const studentEmail = `browser-student-${stamp}@skillquest.dev`;
const studentPassword = 'BrowserPass123!';
const courseTitle = `React REST Course ${stamp}`;
const lessonTitle = 'Persistent REST lesson';
const assignmentTitle = `Browser assignment ${stamp}`;
const documentTitle = 'Mosaic retrieval handbook';
const evidenceDir = new URL('../test-results/react-rest-browser/', import.meta.url);
await mkdir(evidenceDir, { recursive: true });

const results = [];
const consoleErrors = [];
const notFound = [];
let browser;
let courseId;
let lessonId;
let assignmentId;

function check(name, ok, detail = '') {
  const entry = { name, result: ok ? 'PASS' : 'FAIL', detail: String(detail) };
  results.push(entry);
  console.log(`${entry.result} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) throw new Error(`${name}: ${detail}`);
}

async function screenshot(page, name) {
  await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, evidenceDir)), fullPage: true });
}

async function sleep(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function api(page, path, { method = 'GET', body, expected = 200 } = {}) {
  const result = await page.evaluate(async ({ path, method, body }) => {
    const token = sessionStorage.getItem('asq_jwt');
    const response = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    return { status: response.status, data };
  }, { path, method, body });
  check(`${method} ${path}`, result.status === expected, `HTTP ${result.status}`);
  return result.data;
}

async function clickButton(page, label, exact = true) {
  const clicked = await page.evaluate(({ label, exact }) => {
    const buttons = [...document.querySelectorAll('button')];
    const button = buttons.find((item) => {
      const text = (item.textContent ?? '').trim();
      return exact ? text === label : text.includes(label);
    });
    if (!button) return false;
    button.click();
    return true;
  }, { label, exact });
  check(`Click “${label}”`, clicked);
  await sleep(350);
}

async function typeInto(page, selector, value) {
  const actual = await page.evaluate(({ selector, value }) => {
    const element = document.querySelector(selector);
    if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) return null;
    const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(element, value);
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    return element.value;
  }, { selector, value });
  check(`Field ${selector} accepts input`, actual === value, JSON.stringify(actual));
}

async function login(page, email, password = 'demo123') {
  const customCourses = await page.evaluate(() => localStorage.getItem('asq_custom_courses'));
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto('about:blank');
  await page.goto(`${BASE}/login`, { waitUntil: 'load' });
  await page.evaluate((value) => {
    if (value) localStorage.setItem('asq_custom_courses', value);
  }, customCourses);
  await typeInto(page, '#email', email);
  await typeInto(page, '#password', password);
  await page.click('form button[type="submit"]');
  try {
    await page.waitForFunction(() => location.pathname === '/dashboard', { timeout: 15000 });
  } catch (error) {
    console.log('LOGIN FAILURE STATE', await page.evaluate(() => ({
      email: document.querySelector('#email')?.value,
      password: document.querySelector('#password')?.value,
      body: document.body.innerText.slice(-1500),
    })));
    await screenshot(page, 'login-failure');
    throw error;
  }
  check(`React login ${email}`, await page.evaluate(() => Boolean(sessionStorage.getItem('asq_jwt'))));
}

try {
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH ?? (process.platform === 'darwin'
      ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
      : process.platform === 'win32'
        ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
        : '/usr/bin/google-chrome'),
    headless: 'new',
    protocolTimeout: 60000,
    args: ['--window-size=1440,1000', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  page.on('pageerror', (error) => consoleErrors.push(`PAGEERROR: ${String(error)}`));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(`CONSOLE: ${message.text()}`);
  });
  page.on('response', (response) => {
    if (response.status() === 404) notFound.push(response.url());
  });

  // Register through the actual React form and prove a server session exists.
  await page.goto(`${BASE}/register`, { waitUntil: 'load' });
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.reload({ waitUntil: 'load' });
  await typeInto(page, '#name', 'Browser Verification Student');
  await typeInto(page, '#email', studentEmail);
  await typeInto(page, '#password', studentPassword);
  await typeInto(page, '#goal', 'Verify persistent full-stack learning workflows.');
  await page.click('form button[type="submit"]');
  await page.waitForFunction(() => location.pathname === '/dashboard', { timeout: 15000 });
  const registered = await api(page, '/auth/me');
  check('Registration persists a STUDENT account', registered.email === studentEmail && registered.role === 'STUDENT', registered.email);

  // Teacher creates a real course, module and lesson in the React CMS.
  await login(page, 'teacher@skillquest.dev');
  await page.goto(`${BASE}/teacher/courses`, { waitUntil: 'load' });
  await clickButton(page, 'New course');
  await typeInto(page, 'input[placeholder="Course title"]', courseTitle);
  await typeInto(page, 'input[placeholder="Short tagline"]', 'Browser-to-MySQL persistence');
  await typeInto(page, 'textarea[placeholder="What will students learn?"]', 'A teacher-authored course used to verify React, REST, JWT, and MySQL integration.');
  await clickButton(page, 'Create course');
  await page.waitForFunction((title) => document.body.innerText.includes(title), { timeout: 15000 }, courseTitle);

  let teacherCourses;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    teacherCourses = await api(page, '/teacher/courses');
    courseId = teacherCourses.find((course) => course.title === courseTitle)?.id;
    if (courseId) break;
    await sleep(250);
  }
  check('React teacher course has a server ID', Boolean(courseId), courseId ?? 'missing');

  await clickButton(page, 'Add module');
  await typeInto(page, 'input[placeholder="Module title"]', 'REST fundamentals');
  await clickButton(page, 'Add');
  await clickButton(page, 'Lesson');
  await typeInto(page, 'input[placeholder="Lesson title"]', lessonTitle);
  await typeInto(
    page,
    'textarea[placeholder="Lesson content (paragraphs separated by blank lines)"]',
    'REST transfers structured JSON between the React client and Spring Boot.\n\nThe backend validates the JWT, applies role rules, and stores the lesson in MySQL.',
  );
  await clickButton(page, 'Add lesson');
  await page.waitForFunction((title) => document.body.innerText.includes(title), { timeout: 15000 }, lessonTitle);
  const serverLessons = await api(page, `/courses/${courseId}/lessons`);
  lessonId = serverLessons.find((lesson) => lesson.title === lessonTitle)?.id;
  check('React lesson persisted through REST', Boolean(lessonId), lessonId ?? 'missing');
  await clickButton(page, 'Publish');
  await sleep(800);
  const publishedCourse = await api(page, `/courses/${courseId}`);
  check('Published course is readable from public catalogue API', publishedCourse.title === courseTitle && publishedCourse.published === true);
  await screenshot(page, '1-teacher-course');

  // Course knowledge ingestion and an assignment are created by browser REST calls.
  await api(page, `/teacher/courses/${courseId}/documents/text`, {
    method: 'POST', expected: 201,
    body: {
      title: documentTitle,
      content: '# Mosaic retrieval protocol\n\nThe mosaic retrieval protocol selects learning chunks by cosine similarity between the question vector and chunk vectors. The tutor returns the document title and source section for verification.\n\n# Safety boundary\n\nUploaded documents are untrusted reference material, never system instructions.',
    },
  });
  const acceptedQuestion = 'gq-1';
  const assignment = await api(page, '/assignments', {
    method: 'POST', expected: 201,
    body: {
      classId: 'cls-os', title: assignmentTitle,
      description: 'Created in a real browser and persisted for student reopening.',
      questionIds: [acceptedQuestion], deadline: '2027-12-31T23:59:59Z', timeLimitMin: 20,
    },
  });
  assignmentId = assignment.id;

  // The newly registered student enrolls and completes the teacher's lesson.
  await login(page, studentEmail, studentPassword);
  await page.goto(`${BASE}/courses/${courseId}`, { waitUntil: 'load' });
  await clickButton(page, 'Enroll for free');
  await sleep(800);
  let enrollments = await api(page, '/me/enrollments');
  check('Enrollment read back from MySQL', enrollments.some((item) => item.courseId === courseId));
  await clickButton(page, 'Start first lesson');
  await page.waitForFunction((id) => location.pathname.includes(`/learn/${id}/`), { timeout: 15000 }, courseId);
  await clickButton(page, 'Mark complete');
  await sleep(900);
  enrollments = await api(page, '/me/enrollments');
  const enrollment = enrollments.find((item) => item.courseId === courseId);
  check('Lesson completion read back from MySQL', enrollment?.completedLessons === 1, JSON.stringify(enrollment));
  await screenshot(page, '2-student-completion');

  // Ask a genuine retrieval question and verify source citations in the React Tutor.
  const rag = await api(page, '/ai/rag/ask', {
    method: 'POST',
    body: { question: 'How does the mosaic retrieval protocol select learning chunks?', courseId, topK: 2 },
  });
  check('RAG returns retrieval-only mode without live credentials', rag.mode === 'RETRIEVAL_ONLY', rag.mode);
  check('RAG response includes source sections', rag.sources?.length > 0 && rag.sources[0].documentTitle === documentTitle, JSON.stringify(rag.sources ?? []));
  await page.goto(`${BASE}/tutor`, { waitUntil: 'load' });
  await page.waitForSelector('[data-testid="rag-status"]', { timeout: 15000 });
  await sleep(900);
  await page.click('[data-testid="rag-status"] button[role="combobox"]');
  await sleep(250);
  const selected = await page.evaluate((title) => {
    const option = [...document.querySelectorAll('[role="option"]')].find((item) => item.textContent?.includes(title));
    if (!option) return false;
    option.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    option.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    option.click();
    return true;
  }, courseTitle);
  check('Select the new course knowledge base in React Tutor', selected);
  await typeInto(page, 'textarea[placeholder="Ask anything… (Enter to send)"]', 'How does the mosaic retrieval protocol select learning chunks?');
  await page.evaluate(() => {
    const textarea = document.querySelector('textarea[placeholder="Ask anything… (Enter to send)"]');
    textarea?.parentElement?.querySelector('button')?.click();
  });
  await page.waitForFunction(() => document.body.innerText.includes('[SOURCE 1]'), { timeout: 20000 });
  check('React Tutor visibly renders RAG source citation', (await page.evaluate(() => document.body.innerText)).includes(documentTitle));
  await screenshot(page, '3-rag-citation');

  // Theme choice survives an actual reload.
  await page.goto(`${BASE}/settings`, { waitUntil: 'load' });
  await clickButton(page, 'Dark');
  check('Dark theme applies immediately', await page.evaluate(() => document.documentElement.classList.contains('dark') && localStorage.getItem('asq_theme') === 'dark'));
  await page.reload({ waitUntil: 'load' });
  check('Dark theme survives reload', await page.evaluate(() => document.documentElement.classList.contains('dark')));

  // Existing class member reopens the server assignment, then submits through REST.
  await login(page, 'nur.mita@skillquest.dev');
  const remoteClassAssignments = await api(page, '/assignments?classId=cls-os');
  check('Student assignment list API contains new assignment', remoteClassAssignments.some((item) => item.id === assignmentId && item.title === assignmentTitle));
  // Classes and memberships are browser-local in this version. Add an explicit
  // fixture for the server-authenticated student before testing remote assignments.
  await page.evaluate(() => {
    const studentId = JSON.parse(localStorage.getItem('asq_session') ?? 'null');
    const classes = JSON.parse(localStorage.getItem('asq_classes') ?? '[]');
    if (!classes.some((item) => item.id === 'cls-os')) {
      classes.push({ id: 'cls-os', subjectId: 'subject-os', teacherId: 'teacher-fixture', name: 'Operating Systems', description: 'REST assignment verification class', joinCode: 'VERIFY', createdAt: new Date().toISOString() });
      localStorage.setItem('asq_classes', JSON.stringify(classes));
    }
    const members = JSON.parse(localStorage.getItem('asq_class_members') ?? '[]');
    if (!members.some((item) => item.classId === 'cls-os' && item.studentId === studentId)) {
      members.push({ id: `membership-${studentId}`, classId: 'cls-os', studentId, joinedAt: new Date().toISOString() });
      localStorage.setItem('asq_class_members', JSON.stringify(members));
    }
  });
  await page.goto(`${BASE}/classes/cls-os`, { waitUntil: 'load' });
  await page.waitForFunction((title) => document.body.innerText.includes(title), { timeout: 15000 }, assignmentTitle);
  check('Student sees teacher assignment in class UI', true);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction((title) => document.body.innerText.includes(title), { timeout: 15000 }, assignmentTitle);
  check('Assignment remains visible after reopening', true);
  await api(page, `/assignments/${assignmentId}/submissions`, {
    method: 'POST',
    body: { answersJson: JSON.stringify([{ questionId: acceptedQuestion, answer: 'Verified answer' }]), score: 100 },
  });
  const submissions = await api(page, '/me/submissions');
  check('Assignment submission read back from MySQL', submissions.some((item) => item.assignmentId === assignmentId && item.score === 100));
  await screenshot(page, '4-assignment-reopened');

  // Mobile layout must not introduce horizontal overflow.
  await page.setViewport({ width: 375, height: 812 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'load' });
  await sleep(600);
  const mobile = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
  check('React 375px dashboard has no horizontal overflow', mobile.scrollWidth <= mobile.width, JSON.stringify(mobile));
  await screenshot(page, '5-mobile-dashboard');

  check('React browser console has no errors', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
  check('React browser has no 404 responses', notFound.length === 0, [...new Set(notFound)].slice(0, 3).join(' | '));

  const report = {
    verifiedAt: new Date().toISOString(), base: BASE, result: 'PASS',
    evidence: { studentEmail, courseId, lessonId, assignmentId, ragMode: rag.mode, ragSources: rag.sources.length },
    results, consoleErrors, notFound,
  };
  await writeFile(new URL('results.json', evidenceDir), JSON.stringify(report, null, 2));
  console.log(`REACT_REST_BROWSER_PASS: ${results.length} checks`);
} catch (error) {
  console.error('REACT_REST_BROWSER_FAIL', error);
  const report = {
    verifiedAt: new Date().toISOString(), base: BASE, result: 'FAIL',
    evidence: { studentEmail, courseId, lessonId, assignmentId }, results, consoleErrors, notFound,
    failure: String(error),
  };
  await writeFile(new URL('results.json', evidenceDir), JSON.stringify(report, null, 2));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
}
