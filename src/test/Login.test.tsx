import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import Login from '@/pages/Login';
import { AuthProvider } from '@/hooks/useAuth';
import { getAuthToken } from '@/services/apiClient';

const authPayload = {
  token: 'signed-jwt', expiresAt: '2026-11-25T12:00:00Z',
  user: { id: 1, name: 'NUR MITA', email: 'nur.mita@skillquest.dev', role: 'STUDENT', goal: 'Learn AI', createdAt: '2026-01-01T00:00:00Z' },
};
function renderLogin() {
  return render(<AuthProvider><MemoryRouter initialEntries={['/login']}><Routes><Route path="/login" element={<Login />} /><Route path="/dashboard" element={<h1>Dashboard destination</h1>} /></Routes></MemoryRouter></AuthProvider>);
}

describe('server login component and route navigation', () => {
  it('renders the sign-in form and navigates after real API success', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(authPayload), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderLogin();
    await user.type(screen.getByLabelText('Email'), 'nur.mita@skillquest.dev');
    await user.type(screen.getByLabelText('Password'), 'demo123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('heading', { name: 'Dashboard destination' })).toBeInTheDocument();
    expect(getAuthToken()).toBe('signed-jwt');
    expect(JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string)).toMatchObject({ email: 'nur.mita@skillquest.dev' });
  });

  it('shows server rejection and never turns bad credentials into offline success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' }), { status: 401 })));
    const user = userEvent.setup();
    renderLogin();
    await user.type(screen.getByLabelText('Email'), 'nur.mita@skillquest.dev');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Email or password is incorrect.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Dashboard destination' })).not.toBeInTheDocument();
    expect(getAuthToken()).toBeNull();
  });
});
