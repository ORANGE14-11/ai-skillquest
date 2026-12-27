import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User, UserRole } from '@/types';
import { currentUser, hashPassword, store, uid } from '@/lib/store';
import { apiRequest, getAuthToken, isNetworkError, setAuthToken } from '@/services/apiClient';

export type AuthMode = 'SERVER' | 'OFFLINE' | 'CONNECTING';

interface AuthCtx {
  user: User | null;
  authMode: AuthMode;
  login: (email: string, password: string) => Promise<string | null>;
  register: (name: string, email: string, password: string, goal: string, role: UserRole) => Promise<string | null>;
  updateProfile: (patch: Partial<Pick<User, 'name' | 'goal' | 'bio' | 'avatar'>>) => void;
  logout: () => void;
}

interface ServerUser {
  id: number;
  name: string;
  email: string;
  role: 'STUDENT' | 'TEACHER' | 'INSTITUTION_ADMIN' | 'PLATFORM_ADMIN';
  goal: string | null;
  createdAt: string;
}

interface ServerAuth {
  token: string;
  expiresAt: string;
  user: ServerUser;
}

const Ctx = createContext<AuthCtx>(null!);

function toLocalUser(server: ServerUser): User {
  return {
    id: `server-${server.id}`,
    name: server.name,
    email: server.email,
    // Server-authenticated users never need a local password or password hash.
    passwordHash: '',
    role: server.role === 'STUDENT' ? 'LEARNER' : server.role === 'TEACHER' ? 'TEACHER' : 'ADMIN',
    goal: server.goal ?? '',
    createdAt: server.createdAt,
  };
}

function rememberServerUser(server: ServerUser) {
  const user = toLocalUser(server);
  const users = store.listUsers();
  const index = users.findIndex((item) => item.email.toLowerCase() === user.email.toLowerCase());
  if (index >= 0) users[index] = {
    ...users[index], ...user,
    id: users[index].id,
    avatar: users[index].avatar,
    bio: users[index].bio,
    passwordHash: users[index].passwordHash,
  };
  else users.push(user);
  store.saveUsers(users);
  const remembered = users.find((item) => item.email.toLowerCase() === user.email.toLowerCase()) ?? user;
  store.setSession(remembered.id);
  return remembered;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => currentUser());
  const [authMode, setAuthMode] = useState<AuthMode>(() => getAuthToken() ? 'CONNECTING' : 'OFFLINE');

  useEffect(() => {
    if (!getAuthToken()) return;
    let active = true;
    apiRequest<ServerUser>('/auth/me')
      .then((server) => {
        if (!active) return;
        setUser(rememberServerUser(server));
        setAuthMode('SERVER');
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (!isNetworkError(error)) {
          setAuthToken(null);
          store.setSession(null);
          setUser(null);
        }
        setAuthMode('OFFLINE');
      });
    return () => { active = false; };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await apiRequest<ServerAuth>('/auth/login', {
        method: 'POST', authenticated: false, body: { email, password },
      });
      setAuthToken(response.token);
      setUser(rememberServerUser(response.user));
      setAuthMode('SERVER');
      return null;
    } catch (error) {
      if (!isNetworkError(error)) return error instanceof Error ? error.message : 'Sign in failed.';
    }

    // Deliberate fallback only for a network outage, never for rejected credentials.
    const local = store.listUsers().find((item) => item.email.toLowerCase() === email.toLowerCase());
    if (!local || !local.passwordHash) return 'The server is unavailable, and this is not an offline demo account.';
    if (local.passwordHash !== hashPassword(password)) return 'Incorrect password.';
    setAuthToken(null);
    store.setSession(local.id);
    setUser(local);
    setAuthMode('OFFLINE');
    return null;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, goal: string, role: UserRole) => {
    try {
      const response = await apiRequest<ServerAuth>('/auth/register', {
        method: 'POST', authenticated: false,
        body: { name, email, password, goal, role: role === 'TEACHER' ? 'TEACHER' : 'STUDENT' },
      });
      setAuthToken(response.token);
      setUser(rememberServerUser(response.user));
      setAuthMode('SERVER');
      return null;
    } catch (error) {
      if (!isNetworkError(error)) return error instanceof Error ? error.message : 'Registration failed.';
    }

    const users = store.listUsers();
    if (users.some((item) => item.email.toLowerCase() === email.toLowerCase())) return 'An account with that email already exists.';
    const local: User = {
      id: uid(), name, email, passwordHash: hashPassword(password), role, goal,
      createdAt: new Date().toISOString(),
    };
    users.push(local);
    store.saveUsers(users);
    store.setSession(local.id);
    setAuthToken(null);
    setUser(local);
    setAuthMode('OFFLINE');
    return null;
  }, []);

  const logout = useCallback(() => {
    if (getAuthToken()) void apiRequest('/auth/logout', { method: 'POST' }).catch(() => undefined);
    setAuthToken(null);
    store.setSession(null);
    setUser(null);
    setAuthMode('OFFLINE');
  }, []);

  const updateProfile = useCallback((patch: Partial<Pick<User, 'name' | 'goal' | 'bio' | 'avatar'>>) => {
    setUser((current) => {
      if (!current) return current;
      const updated = { ...current, ...patch };
      store.saveUsers(store.listUsers().map((item) => item.id === current.id ? updated : item));
      return updated;
    });
  }, []);

  return <Ctx.Provider value={{ user, authMode, login, register, updateProfile, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
