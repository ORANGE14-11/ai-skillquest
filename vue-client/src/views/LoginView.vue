<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { api, errorMessage, type User } from '../api';

interface AuthResponse { token: string; expiresAt: string; user: User }
const router = useRouter();
const email = ref('nur.mita@skillquest.dev');
const password = ref('demo123');
const loading = ref(false);
const error = ref('');
const success = ref('');

function useAccount(kind: 'student' | 'teacher') {
  email.value = kind === 'student' ? 'nur.mita@skillquest.dev' : 'teacher@skillquest.dev';
  password.value = 'demo123';
  error.value = '';
}
async function login() {
  error.value = '';
  success.value = '';
  if (!email.value.trim() || !password.value) {
    error.value = 'Enter both email and password.';
    return;
  }
  loading.value = true;
  try {
    const { data } = await api.post<AuthResponse>('/auth/login', { email: email.value.trim(), password: password.value });
    sessionStorage.setItem('skillquest_vue_jwt', data.token);
    sessionStorage.setItem('skillquest_vue_user', JSON.stringify(data.user));
    window.dispatchEvent(new Event('skillquest-auth-changed'));
    success.value = `Signed in as ${data.user.name}.`;
    await router.push('/courses');
  } catch (cause) {
    error.value = errorMessage(cause);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="auth-layout" aria-labelledby="login-title">
    <div class="auth-intro">
      <span class="section-label">SERVER-AUTHENTICATED ACCESS</span>
      <h1 id="login-title">Continue your learning quest.</h1>
      <p>This companion client reads and writes the same MySQL-backed learning data as the main SkillQuest application.</p>
      <ul class="feature-list">
        <li>JWT secured with a 60-minute expiration</li>
        <li>BCrypt password verification on Spring Boot</li>
        <li>Student and teacher permissions enforced by the API</li>
      </ul>
    </div>
    <form class="panel auth-form" @submit.prevent="login">
      <h2>Sign in</h2>
      <p class="muted">Use an existing account or select a local demo identity.</p>
      <div class="demo-switch" aria-label="Demo account selection">
        <button type="button" class="button button-quiet" @click="useAccount('student')">Student demo</button>
        <button type="button" class="button button-quiet" @click="useAccount('teacher')">Teacher demo</button>
      </div>
      <label>Email<input v-model="email" type="email" autocomplete="email" required :disabled="loading" /></label>
      <label>Password<input v-model="password" type="password" autocomplete="current-password" required :disabled="loading" /></label>
      <p v-if="error" class="alert alert-error" role="alert">{{ error }}</p>
      <p v-if="success" class="alert alert-success" role="status">{{ success }}</p>
      <button class="button button-primary button-wide" type="submit" :disabled="loading">
        {{ loading ? 'Signing in…' : 'Sign in securely' }}
      </button>
    </form>
  </section>
</template>
