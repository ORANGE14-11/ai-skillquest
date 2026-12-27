import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const base = process.env.VUE_URL ?? 'http://127.0.0.1:5174';
const api = process.env.API_URL ?? 'http://127.0.0.1:8080/api';
const stamp = Date.now().toString(36);
const course = { id: `vue-browser-${stamp}`, title: `Vue Browser Course ${stamp}`, tagline: 'A teacher-created course persisted through Axios', description: 'This course verifies Vue Router, teacher authorization, JSON REST creation, student enrollment, lesson reading, and MySQL progress.', level: 'Beginner', published: true };
const shots = new URL('../test-results/vue-browser/', import.meta.url);
await mkdir(shots, { recursive: true });
const results = [];
const consoleErrors = [];
const notFound = [];
const check = (name, ok, detail = '') => { results.push({ name, result: ok ? 'PASS' : 'FAIL', detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`); if (!ok) process.exitCode = 1; };
const chromeExecutable = process.env.CHROME_PATH ?? (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : process.platform === 'win32'
    ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    : '/usr/bin/google-chrome');
const browser = await puppeteer.launch({ executablePath: chromeExecutable, headless: 'new', protocolTimeout: 120000, args: ['--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
page.on('pageerror', (error) => consoleErrors.push(String(error)));
page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
page.on('response', (response) => { if (response.status() === 404) notFound.push(response.url()); });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const clickText = async (selector, text) => page.evaluate(({ selector, text }) => {
  const element = [...document.querySelectorAll(selector)].find((item) => (item.textContent ?? '').trim().includes(text));
  if (!element) throw new Error(`Missing ${selector} containing ${text}`);
  element.click();
}, { selector, text });
const fillLabel = async (labelText, value) => page.evaluate(({ labelText, value }) => {
  const label = [...document.querySelectorAll('label')].find((item) => (item.textContent ?? '').trim().startsWith(labelText));
  const input = label?.querySelector('input, textarea, select');
  if (!input) throw new Error(`Missing input for ${labelText}`);
  const setter = Object.getOwnPropertyDescriptor(input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value')?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}, { labelText, value });
const login = async (kind) => {
  await page.goto(`${base}/login`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await clickText('button', kind === 'teacher' ? 'Teacher demo' : 'Student demo');
  await clickText('button', 'Sign in securely');
  await page.waitForFunction(() => location.pathname === '/courses', { timeout: 15000 });
};

try {
  await login('teacher');
  check('Vue teacher login reaches live catalogue', await page.evaluate(() => document.body.innerText.includes('Courses persisted in MySQL')));
  await page.goto(`${base}/teacher/courses/new`, { waitUntil: 'networkidle0' });
  await fillLabel('Course title', course.title);
  await fillLabel('URL identifier', course.id);
  await fillLabel('Short tagline', course.tagline);
  await fillLabel('Course description', course.description);
  await clickText('button', 'Create course');
  await page.waitForFunction((title) => document.body.innerText.includes(title) && location.pathname.startsWith('/courses/'), { timeout: 15000 }, course.title);
  const created = await (await fetch(`${api}/courses/${course.id}`)).json();
  check('Teacher course creation persisted through REST', created.id === course.id && created.title === course.title);
  await page.screenshot({ path: new URL('1-teacher-course.png', shots).pathname, fullPage: true });

  await login('student');
  await page.goto(`${base}/courses/${course.id}`, { waitUntil: 'networkidle0' });
  await clickText('button', 'Enroll in course');
  await page.waitForFunction(() => document.body.innerText.includes('Enrollment saved to MySQL'), { timeout: 15000 });
  check('Vue student enrollment shows persistent success', true);
  const noLessons = await page.evaluate(() => document.body.innerText.includes('no published lessons'));
  check('Empty course state is explicit', noLessons);

  const teacherLogin = await (await fetch(`${api}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'teacher@skillquest.dev', password: 'demo123' }) })).json();
  const lessonId = `vue-lesson-${stamp}`;
  const lessonResponse = await fetch(`${api}/courses/${course.id}/lessons`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherLogin.token}` }, body: JSON.stringify({ id: lessonId, moduleId: 'module-1', title: 'REST persistence lesson', type: 'text', minutes: 10, content: 'A REST request carries structured JSON to Spring Boot. The service validates ownership and stores the lesson in MySQL.' }) });
  check('Lesson fixture created through teacher API', lessonResponse.status === 201, String(lessonResponse.status));
  await page.reload({ waitUntil: 'networkidle0' });
  await clickText('summary', 'REST persistence lesson');
  await clickText('button', 'Mark lesson complete');
  await page.waitForFunction(() => document.body.innerText.includes('Progress was saved to MySQL'), { timeout: 15000 });
  const studentToken = await page.evaluate(() => sessionStorage.getItem('skillquest_vue_jwt'));
  const enrollments = await (await fetch(`${api}/me/enrollments`, { headers: { Authorization: `Bearer ${studentToken}` } })).json();
  const enrollment = enrollments.find((item) => item.courseId === course.id);
  check('Lesson completion read back from MySQL API', enrollment?.completedLessons === 1, `completedLessons=${enrollment?.completedLessons}`);
  await page.screenshot({ path: new URL('2-student-completion.png', shots).pathname, fullPage: true });

  await page.setViewport({ width: 375, height: 812 });
  await page.goto(`${base}/courses`, { waitUntil: 'networkidle0' });
  await sleep(500);
  const mobile = await page.evaluate(() => ({ viewport: innerWidth, scrollWidth: document.documentElement.scrollWidth, title: document.querySelector('h1')?.textContent }));
  check('Vue 375px layout has no horizontal overflow', mobile.viewport === mobile.scrollWidth, JSON.stringify(mobile));
  await page.screenshot({ path: new URL('3-mobile-catalogue.png', shots).pathname, fullPage: true });
  check('Vue browser console has no errors', consoleErrors.length === 0, consoleErrors.slice(0, 4).join(' | '));
  check('Vue browser has no 404 responses', notFound.length === 0, notFound.slice(0, 4).join(' | '));
} catch (error) {
  check('Vue browser workflow completed without exception', false, String(error));
  await page.screenshot({ path: new URL('fatal.png', shots).pathname, fullPage: true }).catch(() => undefined);
} finally {
  await writeFile(new URL('results.json', shots), JSON.stringify({ verifiedAt: new Date().toISOString(), courseId: course.id, results, consoleErrors, notFound }, null, 2));
  await browser.close();
}
