import { listKey, saveKey, uid } from '@/lib/store';
import { unlockedAchievements } from './platformService';
import { ACHIEVEMENTS } from '@/types';

// ── gamification: XP, streaks, activity, notifications, enrollments ─────────

export interface XpEvent {
  id: string;
  userId: string;
  amount: number;
  reason: string;
  createdAt: string;
}

const XP_PER_ACHIEVEMENT = 120;
const XP_PER_ASSESSMENT = 200;
const XP_PER_QUIZ_SUBMISSION = 60;

/** award XP once per (user, reason-key) — reason keys must be deterministic */
export function awardXp(userId: string, amount: number, key: string): boolean {
  const all = listKey<XpEvent>('xpLog');
  if (all.some((e) => e.userId === userId && e.reason === key)) return false;
  saveKey<XpEvent>('xpLog', [
    ...all,
    { id: uid(), userId, amount, reason: key, createdAt: new Date().toISOString() },
  ]);
  recordActivity(userId);
  return true;
}

export function xpFor(userId: string): number {
  return listKey<XpEvent>('xpLog')
    .filter((e) => e.userId === userId)
    .reduce((s, e) => s + e.amount, 0);
}

export function xpEventsFor(userId: string, limit = 8): XpEvent[] {
  return listKey<XpEvent>('xpLog')
    .filter((e) => e.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

/** recompute all deterministic XP grants (assessments, quizzes, achievements) */
export function reconcileXp(userId: string, stats: { assessments: number; quizSubs: number }) {
  for (let i = 0; i < stats.assessments; i++)
    awardXp(userId, XP_PER_ASSESSMENT, `assessment-${i + 1}`);
  for (let i = 0; i < stats.quizSubs; i++)
    awardXp(userId, XP_PER_QUIZ_SUBMISSION, `quiz-${i + 1}`);
  for (const code of unlockedAchievements(userId))
    awardXp(userId, XP_PER_ACHIEVEMENT, `ach-${code}`);
}

export function levelForXp(xp: number): { level: number; into: number; next: number } {
  let level = 1;
  let need = 300;
  let rest = xp;
  while (rest >= need && level < 60) {
    rest -= need;
    level += 1;
    need = Math.round(need * 1.35);
  }
  return { level, into: rest, next: need };
}

// ── activity & streaks ───────────────────────────────────────────────────────

export interface ActivityDay {
  userId: string;
  date: string; // YYYY-MM-DD
  minutes: number;
}

const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function recordActivity(userId: string, minutes = 10) {
  const today = dayKey();
  const all = listKey<ActivityDay>('activity');
  const i = all.findIndex((a) => a.userId === userId && a.date === today);
  if (i >= 0) all[i].minutes += minutes;
  else all.push({ userId, date: today, minutes });
  saveKey<ActivityDay>('activity', all);
}

export function streakFor(userId: string): number {
  const days = new Set(
    listKey<ActivityDay>('activity')
      .filter((a) => a.userId === userId)
      .map((a) => a.date)
  );
  let streak = 0;
  const d = new Date();
  // today may not have activity yet — start counting from today or yesterday
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/** minutes for each of the last 7 days, oldest → newest */
export function weekActivity(userId: string): { label: string; minutes: number }[] {
  const map = new Map(
    listKey<ActivityDay>('activity')
      .filter((a) => a.userId === userId)
      .map((a) => [a.date, a.minutes])
  );
  const out: { label: string; minutes: number }[] = [];
  const d = new Date();
  d.setDate(d.getDate() - 6);
  for (let i = 0; i < 7; i++) {
    const k = dayKey(d);
    out.push({ label: d.toLocaleDateString(undefined, { weekday: 'short' }), minutes: map.get(k) ?? 0 });
    d.setDate(d.getDate() + 1);
  }
  return out;
}

// ── notifications ────────────────────────────────────────────────────────────

export interface NotifPrefs {
  reminders: boolean;
  achievements: boolean;
  community: boolean;
  recommendations: boolean;
}

const PREFS_KEY = 'asq_notify_prefs';

export function getNotifPrefs(): NotifPrefs {
  try {
    return { reminders: true, achievements: true, community: true, recommendations: true, ...JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') };
  } catch {
    return { reminders: true, achievements: true, community: true, recommendations: true };
  }
}

export function saveNotifPrefs(p: NotifPrefs) {
  localStorage.setItem(PREFS_KEY, JSON.stringify(p));
}

const KIND_PREF: Record<AppNotification['kind'], keyof NotifPrefs> = {
  ACHIEVEMENT: 'achievements',
  REMINDER: 'reminders',
  RECOMMENDATION: 'recommendations',
  COMMUNITY: 'community',
};

export interface AppNotification {
  id: string;
  userId: string;
  kind: 'ACHIEVEMENT' | 'REMINDER' | 'RECOMMENDATION' | 'COMMUNITY';
  text: string;
  read: boolean;
  createdAt: string;
}

export function notify(userId: string, kind: AppNotification['kind'], text: string) {
  if (!getNotifPrefs()[KIND_PREF[kind]]) return;
  const all = listKey<AppNotification>('notifications');
  if (all.some((n) => n.userId === userId && n.text === text)) return;
  saveKey<AppNotification>('notifications', [
    ...all,
    { id: uid(), userId, kind, text, read: false, createdAt: new Date().toISOString() },
  ]);
}

export function notificationsFor(userId: string): AppNotification[] {
  return listKey<AppNotification>('notifications')
    .filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function markAllRead(userId: string) {
  saveKey<AppNotification>(
    'notifications',
    listKey<AppNotification>('notifications').map((n) =>
      n.userId === userId ? { ...n, read: true } : n
    )
  );
}

// ── learning-path enrollment & lesson progress ───────────────────────────────

export interface PathProgress {
  userId: string;
  pathId: string;
  completedLessons: number;
  totalLessons: number;
  updatedAt: string;
}

export function enrollPath(userId: string, pathId: string, totalLessons: number) {
  const all = listKey<PathProgress>('pathProgress');
  if (all.some((p) => p.userId === userId && p.pathId === pathId)) return;
  saveKey<PathProgress>('pathProgress', [
    ...all,
    { userId, pathId, completedLessons: 0, totalLessons, updatedAt: new Date().toISOString() },
  ]);
  notify(userId, 'RECOMMENDATION', `You enrolled in a new learning path. First lesson is waiting for you!`);
  awardXp(userId, 50, `enroll-${pathId}`);
}

export function pathProgressFor(userId: string): PathProgress[] {
  return listKey<PathProgress>('pathProgress').filter((p) => p.userId === userId);
}

export function advancePath(userId: string, pathId: string) {
  const all = listKey<PathProgress>('pathProgress');
  const i = all.findIndex((p) => p.userId === userId && p.pathId === pathId);
  if (i < 0) return;
  all[i] = {
    ...all[i],
    completedLessons: Math.min(all[i].totalLessons, all[i].completedLessons + 1),
    updatedAt: new Date().toISOString(),
  };
  saveKey<PathProgress>('pathProgress', all);
  recordActivity(userId, 15);
  awardXp(userId, 20, `lesson-${pathId}-${all[i].completedLessons}`);
  if (all[i].completedLessons >= all[i].totalLessons)
    notify(userId, 'ACHIEVEMENT', `Path completed! All ${all[i].totalLessons} lessons done — certificate earned.`);
}

// ── project completion ───────────────────────────────────────────────────────

export function completeProject(userId: string, projectId: string, xp: number, title: string) {
  const done = awardXp(userId, xp, `project-${projectId}`);
  if (done) notify(userId, 'ACHIEVEMENT', `Project "${title}" marked complete — +${xp} XP earned.`);
}

// ── community ────────────────────────────────────────────────────────────────

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  avatar?: string;
  title: string;
  body: string;
  tag: string;
  likes: string[]; // user ids
  createdAt: string;
}

export const postsSvc = {
  list: () =>
    listKey<Post>('posts').sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  save: (x: Post[]) => saveKey('posts', x),
  create: (authorId: string, authorName: string, title: string, body: string, tag: string, avatar?: string): Post => {
    const p: Post = {
      id: uid(), authorId, authorName, avatar, title, body, tag,
      likes: [], createdAt: new Date().toISOString(),
    };
    postsSvc.save([p, ...postsSvc.list()]);
    return p;
  },
  toggleLike: (postId: string, userId: string) => {
    const all = postsSvc.list();
    const i = all.findIndex((p) => p.id === postId);
    if (i < 0) return;
    const likes = all[i].likes.includes(userId)
      ? all[i].likes.filter((id) => id !== userId)
      : [...all[i].likes, userId];
    all[i] = { ...all[i], likes };
    postsSvc.save(all);
  },
};

/** seed a lively community if the store is empty */
export function seedCommunity(authors: { id: string; name: string; avatar?: string }[]) {
  if (postsSvc.list().length > 0) return;
  const now = Date.now();
  const [a, b, c] = authors;
  if (!a) return;
  postsSvc.create(a.id, a.name,
    'How I passed my ML exam with the adaptive quiz',
    'The question engine kept pushing harder questions on evaluation metrics until I finally understood precision-recall tradeoffs. Three days of mistakes-review and my weak stat went from 41 to 78. Trust the process!',
    'Machine Learning', a.avatar);
  postsSvc.create(b?.id ?? a.id, b?.name ?? a.name,
    'Metro Exit Counter project — ask me anything',
    'Just finished the CV beginner project! The tracking part was trickier than detection. If anyone is stuck on ID switches, drop a comment — happy to share my notebook.',
    'Projects', b?.avatar ?? a.avatar);
  postsSvc.create(c?.id ?? a.id, c?.name ?? a.name,
    'RAG notes app: lessons learned',
    'Built the "Chat with Your Notes" project. Biggest lesson: chunk by section headers, not fixed size, and always show the source passage. Hallucinations dropped to almost zero.',
    'Generative AI', c?.avatar ?? a.avatar);
  // backdate for realism
  const all = postsSvc.list();
  all.forEach((p, i) => { p.createdAt = new Date(now - (i + 1) * 36e5 * 7).toISOString(); });
  postsSvc.save(all);
}

// re-export for convenience
export { ACHIEVEMENTS };
