<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { currentUser, type User } from './api';

const router = useRouter();
const user = ref<User | null>(null);
function refreshUser() { user.value = currentUser(); }
function logout() {
  sessionStorage.removeItem('skillquest_vue_jwt');
  sessionStorage.removeItem('skillquest_vue_user');
  refreshUser();
  router.push('/login');
}
onMounted(() => {
  refreshUser();
  window.addEventListener('skillquest-auth-changed', refreshUser);
});
onUnmounted(() => window.removeEventListener('skillquest-auth-changed', refreshUser));
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <RouterLink class="brand" to="/courses" aria-label="SkillQuest course catalogue">
        <span class="brand-mark" aria-hidden="true">SQ</span>
        <span><strong>SkillQuest</strong><small>Vue practicum client</small></span>
      </RouterLink>
      <nav class="nav-actions" aria-label="Main navigation">
        <RouterLink to="/courses">Courses</RouterLink>
        <RouterLink v-if="user && user.role !== 'STUDENT'" to="/teacher/courses/new">Create course</RouterLink>
        <template v-if="user">
          <span class="identity">{{ user.name }} · {{ user.role.toLowerCase().replace('_', ' ') }}</span>
          <button class="button button-quiet" type="button" @click="logout">Log out</button>
        </template>
        <RouterLink v-else class="button button-primary" to="/login">Sign in</RouterLink>
      </nav>
    </header>
    <main class="main-content"><RouterView /></main>
    <footer class="footer">Vue 3 · TypeScript · Axios · Spring Boot REST API</footer>
  </div>
</template>
