import axios from 'axios';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'STUDENT' | 'TEACHER' | 'INSTITUTION_ADMIN' | 'PLATFORM_ADMIN';
  goal: string | null;
  createdAt: string;
}
export interface Course {
  id: string;
  title: string;
  tagline: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  published: boolean;
  ownerName: string;
  lessonCount: number;
  createdAt: string;
}
export interface Lesson {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  type: 'text' | 'code' | 'quiz';
  minutes: number;
  content: string;
  position: number;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('skillquest_vue_jwt');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((response) => response, (error) => {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    sessionStorage.removeItem('skillquest_vue_jwt');
    sessionStorage.removeItem('skillquest_vue_user');
  }
  return Promise.reject(error);
});

export function currentUser(): User | null {
  const raw = sessionStorage.getItem('skillquest_vue_user');
  if (!raw) return null;
  try { return JSON.parse(raw) as User; } catch { return null; }
}
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    return data?.message ?? (error.code === 'ERR_NETWORK' ? 'Start the Spring Boot API on port 8080 first.' : error.message);
  }
  return 'Unexpected request failure.';
}
