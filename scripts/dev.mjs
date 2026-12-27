import { spawn, execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const viteBin = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));
const healthUrl = process.env.API_HEALTH_URL ?? 'http://127.0.0.1:8080/api/health';
const children = new Set();
let shuttingDown = false;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function backendHealthy() {
  try {
    const response = await fetch(healthUrl, { signal: AbortSignal.timeout(1200) });
    return response.ok;
  } catch {
    return false;
  }
}

function launch(command, args, label, extraEnv = {}) {
  const child = spawn(command, args, {
    cwd: root,
    env: { ...process.env, ...extraEnv },
    stdio: 'inherit',
  });
  children.add(child);
  child.on('error', (error) => {
    console.error(`[skillquest] Could not start ${label}: ${error.message}`);
    void shutdown(1);
  });
  child.on('exit', (code, signal) => {
    children.delete(child);
    if (!shuttingDown) {
      console.error(`[skillquest] ${label} stopped (${signal ?? `exit ${code ?? 1}`}).`);
      void shutdown(code ?? 1);
    }
  });
  return child;
}

async function descendantPids(pid) {
  if (process.platform === 'win32') return [];
  try {
    const { stdout } = await execFileAsync('ps', ['-A', '-o', 'pid=,ppid=']);
    const parents = new Map();
    for (const line of stdout.trim().split('\n')) {
      const match = line.trim().match(/^(\d+)\s+(\d+)$/);
      if (match) parents.set(Number(match[1]), Number(match[2]));
    }
    const result = [];
    const visit = (parent) => {
      for (const [candidate, candidateParent] of parents) {
        if (candidateParent === parent) {
          result.push(candidate);
          visit(candidate);
        }
      }
    };
    visit(pid);
    return result;
  } catch {
    return [];
  }
}

async function stopTree(child, signal = 'SIGTERM') {
  if (!child.pid) return;
  if (process.platform === 'win32') {
    try { await execFileAsync('taskkill', ['/pid', String(child.pid), '/T', ...(signal === 'SIGKILL' ? ['/F'] : [])]); } catch { /* already stopped */ }
    return;
  }
  const descendants = await descendantPids(child.pid);
  for (const pid of descendants.reverse()) {
    try { process.kill(pid, signal); } catch { /* already stopped */ }
  }
  try { child.kill(signal); } catch { /* already stopped */ }
}

async function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  const running = [...children];
  await Promise.all(running.map((child) => stopTree(child)));
  const timer = setTimeout(() => {
    for (const child of running) void stopTree(child, 'SIGKILL');
    process.exit(exitCode);
  }, 1800);
  timer.unref();
  if (running.length === 0) process.exit(exitCode);
}

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => void shutdown(0));
}
process.on('uncaughtException', (error) => {
  console.error('[skillquest] Development startup failed:', error);
  void shutdown(1);
});

async function main() {
  if (await backendHealthy()) {
    console.log('[skillquest] Using the API already running on port 8080.');
  } else {
    console.log('[skillquest] Starting Spring Boot on port 8080…');
    const backend = launch('mvn', ['-q', '-f', 'backend/pom.xml', 'spring-boot:run'], 'Spring Boot API', {
      JWT_SECRET: process.env.JWT_SECRET || 'skillquest-local-development-secret-change-before-production',
      AI_ENABLED: process.env.AI_ENABLED || 'false',
    });
    const deadline = Date.now() + 60_000;
    while (!(await backendHealthy())) {
      if (backend.exitCode !== null) throw new Error('Spring Boot exited before becoming healthy. Read the API log above.');
      if (Date.now() > deadline) throw new Error('Spring Boot did not become healthy within 60 seconds.');
      await sleep(500);
    }
    console.log('[skillquest] Spring Boot is healthy.');
  }

  console.log('[skillquest] Starting React with Vite…');
  launch(process.execPath, [viteBin, ...process.argv.slice(2)], 'React development server');
}

await main();
