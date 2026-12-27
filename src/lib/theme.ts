// Central theme controller — light / dark / system, persisted in localStorage.
// Both AppShell and Settings read/write through these helpers so the theme is
// always applied consistently and survives refreshes.

export type ThemePref = 'light' | 'dark' | 'system';

const KEY = 'asq_theme';

export function getThemePref(): ThemePref {
  const v = localStorage.getItem(KEY);
  return v === 'dark' || v === 'light' || v === 'system' ? v : 'light';
}

export function effectiveIsDark(pref: ThemePref): boolean {
  if (pref === 'dark') return true;
  if (pref === 'light') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export function applyTheme(pref: ThemePref) {
  localStorage.setItem(KEY, pref);
  document.documentElement.classList.toggle('dark', effectiveIsDark(pref));
}

export function initTheme() {
  applyTheme(getThemePref());
  // react to OS changes while on "system"
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getThemePref() === 'system') applyTheme('system');
  });
}
