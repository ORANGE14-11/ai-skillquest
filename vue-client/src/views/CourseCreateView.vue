<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { api, currentUser, errorMessage, type Course } from '../api';

const router = useRouter();
const user = currentUser();
const form = ref({ id: '', title: '', tagline: '', description: '', level: 'Beginner', published: true });
const loading = ref(false);
const error = ref('');
async function createCourse() {
  error.value = '';
  if (!user || user.role === 'STUDENT') { error.value = 'Sign in with a teacher account to create a course.'; return; }
  loading.value = true;
  try {
    const payload = { ...form.value, id: form.value.id.trim() || undefined, title: form.value.title.trim(), tagline: form.value.tagline.trim(), description: form.value.description.trim() };
    const response = await api.post<Course>('/courses', payload);
    await router.push(`/courses/${encodeURIComponent(response.data.id)}`);
  } catch (cause) { error.value = errorMessage(cause); }
  finally { loading.value = false; }
}
</script>

<template>
  <section class="form-page" aria-labelledby="create-title">
    <RouterLink class="back-link" to="/courses">← Course catalogue</RouterLink>
    <span class="section-label">TEACHER REST WORKFLOW</span>
    <h1 id="create-title">Create a persistent course</h1>
    <p>Submitting this form sends JSON to <code>POST /api/courses</code>. Spring Security checks the teacher role on the server.</p>
    <div v-if="!user || user.role === 'STUDENT'" class="state-panel" role="alert"><h2>Teacher access required</h2><p>Sign in as a teacher to use this workflow.</p><RouterLink class="button button-primary" to="/login">Go to sign in</RouterLink></div>
    <form v-else class="panel course-form" @submit.prevent="createCourse">
      <div class="form-grid">
        <label>Course title<input v-model="form.title" required maxlength="180" placeholder="Database Fundamentals" :disabled="loading" /></label>
        <label>URL identifier <span class="optional">optional</span><input v-model="form.id" maxlength="80" pattern="[A-Za-z0-9_\-]+" placeholder="database-fundamentals" :disabled="loading" /></label>
        <label>Short tagline<input v-model="form.tagline" maxlength="300" placeholder="Model, query, and protect relational data" :disabled="loading" /></label>
        <label>Level<select v-model="form.level" :disabled="loading"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
      </div>
      <label>Course description<textarea v-model="form.description" required maxlength="10000" rows="7" placeholder="Explain what learners will study and be able to do." :disabled="loading"></textarea></label>
      <label class="checkbox-label"><input v-model="form.published" type="checkbox" :disabled="loading" /> Publish immediately in the public catalogue</label>
      <p v-if="error" class="alert alert-error" role="alert">{{ error }}</p>
      <div class="form-actions"><RouterLink class="button button-quiet" to="/courses">Cancel</RouterLink><button class="button button-primary" type="submit" :disabled="loading">{{ loading ? 'Saving to MySQL…' : 'Create course' }}</button></div>
    </form>
  </section>
</template>
