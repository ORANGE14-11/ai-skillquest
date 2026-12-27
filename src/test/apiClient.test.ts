import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiRequest, getAuthToken, hasServerSession, setAuthToken } from '@/services/apiClient';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('REST API client', () => {
  beforeEach(() => setAuthToken('valid-token'));

  it('adds the bearer token and serializes JSON requests', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(apiRequest<{ ok: boolean }>('/example', { method: 'POST', body: { title: 'Course' } })).resolves.toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/example');
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer valid-token');
    expect(new Headers(init.headers).get('Content-Type')).toBe('application/json');
    expect(init.body).toBe('{"title":"Course"}');
  });

  it('does not send credentials to public authentication endpoints', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ token: 'new' }));
    vi.stubGlobal('fetch', fetchMock);
    await apiRequest('/auth/login', { method: 'POST', authenticated: false, body: { email: 'a@b.co', password: 'password' } });
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(new Headers(init.headers).has('Authorization')).toBe(false);
  });

  it('clears an expired token on protected 401 responses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ code: 'UNAUTHORIZED', message: 'Expired' }, 401)));
    const request = apiRequest('/auth/me');
    await expect(request).rejects.toMatchObject({ status: 401, code: 'UNAUTHORIZED' });
    expect(getAuthToken()).toBeNull();
  });

  it('keeps a rejected login from deleting an unrelated existing token', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ message: 'Bad credentials' }, 401)));
    await expect(apiRequest('/auth/login', { method: 'POST', authenticated: false })).rejects.toBeInstanceOf(ApiError);
    expect(getAuthToken()).toBe('valid-token');
  });

  it('distinguishes network failure from rejected credentials', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await expect(apiRequest('/courses')).rejects.toMatchObject({ network: true, code: 'API_UNAVAILABLE', status: 0 });
  });

  it('lets the browser set multipart boundaries for uploads', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ id: 1 }, 201));
    vi.stubGlobal('fetch', fetchMock);
    await apiRequest('/upload', { method: 'POST', form: new FormData() });
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(new Headers(init.headers).has('Content-Type')).toBe(false);
  });

  it('reports whether a server session exists', () => {
    expect(hasServerSession()).toBe(true);
    setAuthToken(null);
    expect(hasServerSession()).toBe(false);
  });
});
