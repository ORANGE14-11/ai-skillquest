import { describe, expect, it, vi } from 'vitest';
import { setAuthToken } from '@/services/apiClient';
import { syncEnrollment, syncExerciseAttempt, syncLessonCompletion, syncQuizResult } from '@/services/serverSync';

const ok = () => new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });

describe('learning workflow server synchronization', () => {
  it('does not call the server without a JWT', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(syncEnrollment('python-zero')).resolves.toBe('OFFLINE');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('persists enrollment and completion through their REST endpoints', async () => {
    setAuthToken('student-token');
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(ok()));
    vi.stubGlobal('fetch', fetchMock);
    await expect(syncEnrollment('python-zero')).resolves.toBe('SYNCED');
    await expect(syncLessonCompletion('py-1-1')).resolves.toBe('SYNCED');
    expect(fetchMock.mock.calls.map((call) => call[0])).toEqual(['/api/courses/python-zero/enroll', '/api/lessons/py-1-1/complete']);
    expect(fetchMock.mock.calls.every((call) => (call[1] as RequestInit).method === 'POST')).toBe(true);
  });

  it('persists quiz results and graded practice attempts', async () => {
    setAuthToken('student-token');
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(ok()));
    vi.stubGlobal('fetch', fetchMock);
    await expect(syncQuizResult('python-zero', 'py-1-1', true)).resolves.toBe('SYNCED');
    await expect(syncExerciseAttempt({ exerciseId: 'sum-list', code: 'def sum_list(v): return sum(v)', passed: true, testsPassed: 4, totalTests: 4 })).resolves.toBe('SYNCED');
    expect(JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string)).toEqual({ courseId: 'python-zero', lessonId: 'py-1-1', correct: true });
    expect(JSON.parse((fetchMock.mock.calls[1][1] as RequestInit).body as string)).toMatchObject({ exerciseId: 'sum-list', passed: true, testsPassed: 4 });
  });

  it('reports server errors without deleting local work', async () => {
    setAuthToken('student-token');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"message":"Denied"}', { status: 403 })));
    await expect(syncEnrollment('private-course')).resolves.toBe('ERROR');
    expect(sessionStorage.getItem('asq_jwt')).toBe('student-token');
  });
});
