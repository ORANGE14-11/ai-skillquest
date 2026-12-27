<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { api, currentUser, errorMessage, type Course } from '../api';

const courses = ref<Course[]>([]);
const loading = ref(true);
const error = ref('');
const search = ref('');
const user = currentUser();
const filtered = computed(() => {
  const query = search.value.trim().toLowerCase();
  return courses.value.filter((course) => !query || `${course.title} ${course.tagline} ${course.level}`.toLowerCase().includes(query));
});
async function loadCourses() {
  loading.value = true;
  error.value = '';
  try { courses.value = (await api.get<Course[]>('/courses')).data; }
  catch (cause) { error.value = errorMessage(cause); }
  finally { loading.value = false; }
}
onMounted(loadCourses);
</script>

<template>
  <section aria-labelledby="catalog-title">
    <div class="page-heading">
      <div>
        <span class="section-label">LIVE REST CATALOGUE</span>
        <h1 id="catalog-title">Courses persisted in MySQL</h1>
        <p>Every card below comes from <code>GET /api/courses</code>.</p>
      </div>
      <RouterLink v-if="user && user.role !== 'STUDENT'" class="button button-primary" to="/teacher/courses/new">Create a course</RouterLink>
    </div>
    <div class="catalog-tools">
      <label class="search-label">Search courses<input v-model="search" type="search" placeholder="Title, topic, or level" /></label>
      <span class="result-count" aria-live="polite">{{ filtered.length }} course{{ filtered.length === 1 ? '' : 's' }}</span>
    </div>
    <div v-if="loading" class="state-panel" role="status"><span class="spinner" aria-hidden="true"></span>Loading courses from Spring Boot…</div>
    <div v-else-if="error" class="state-panel" role="alert">
      <h2>Could not load the catalogue</h2><p>{{ error }}</p>
      <button class="button button-primary" type="button" @click="loadCourses">Try again</button>
    </div>
    <div v-else-if="!filtered.length" class="state-panel"><h2>No matching courses</h2><p>Clear the search or create a course as a teacher.</p></div>
    <div v-else class="course-grid">
      <article v-for="course in filtered" :key="course.id" class="course-card">
        <div class="course-meta"><span class="badge">{{ course.level }}</span><span>{{ course.lessonCount }} lessons</span></div>
        <h2>{{ course.title }}</h2>
        <p class="tagline">{{ course.tagline }}</p>
        <p class="description">{{ course.description }}</p>
        <div class="course-footer"><span>By {{ course.ownerName }}</span><RouterLink :to="`/courses/${encodeURIComponent(course.id)}`">View lessons <span aria-hidden="true">→</span></RouterLink></div>
      </article>
    </div>
  </section>
</template>
