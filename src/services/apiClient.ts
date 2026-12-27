const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';
const TOKEN_KEY = 'asq_jwt';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly network: boolean;

  constructor(message: string, status: number, code: string, network = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.network = network;
  }
}

export function getAuthToken(): string | null {
  return typeof sessionStorage === 'undefined' ? null : sessionStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (typeof sessionStorage === 'undefined') return;
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

export function hasServerSession() {
  return Boolean(getAuthToken());
}

export function isNetworkError(error: unknown): error is ApiError {
  return error instanceof ApiError && error.network;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  form?: FormData;
  authenticated?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers();
  const token = getAuthToken();
  if (token && options.authenticated !== false) headers.set('Authorization', `Bearer ${token}`);
  if (options.body !== undefined && !options.form) headers.set('Content-Type', 'application/json');

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.form ?? (options.body !== undefined ? JSON.stringify(options.body) : undefined),
    });
  } catch {
    throw new ApiError('The SkillQuest server is unavailable. You can continue in offline demo mode.', 0, 'API_UNAVAILABLE', true);
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try { payload = JSON.parse(text); } catch { payload = { message: text }; }
  }
  if (!response.ok) {
    const body = payload as { message?: string; code?: string } | null;
    if (response.status === 401 && path !== '/auth/login') setAuthToken(null);
    throw new ApiError(body?.message || `Request failed (${response.status}).`, response.status, body?.code || 'HTTP_ERROR');
  }
  return payload as T;
}
