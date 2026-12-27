<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { api, currentUser, errorMessage, type Course, type Lesson } from '../api';

const route = useRoute();
const course = ref<Course | null>(null);
const lessons = ref<Lesson[]>([]);
const user = ref(currentUser());
const loading = ref(true);
const actionId = ref('');
const error = ref('');
const notice = ref('');
const completed = ref<Set<string>>(new Set());
const enrolled = ref(false);

async function load() {
  loading.value = true;
  error.value = '';
  notice.value = '';
  const id = String(route.params.id);
  try {
    const [courseResponse, lessonResponse] = await Promise.all([
      api.get<Course>(`/courses/${encodeURIComponent(id)}`),
      api.get<Lesson[]>(`/courses/${encodeURIComponent(id)}/lessons`),
    ]);
    course.value = courseResponse.data;
    lessons.value = lessonResponse.data;
    if (user.value?.role === 'STUDENT') {
      const mine = (await api.get<Array<{ courseId: string; completedLessonIds?: string[]; completedLessons?: number }>>('/me/enrollments')).data;
      const enrollment = mine.find((item) => item.courseId === id);
      enrolled.value = Boolean(enrollment);
      if (enrollment?.completedLessonIds) completed.value = new Set(enrollment.completedLessonIds);
    }
  } catch (cause) { error.value = errorMessage(cause); }
  finally { loading.value = false; }
}
async function enroll() {
  if (!course.value) return;
  if (!user.value) { error.value = 'Sign in as a student before enrolling.'; return; }
  actionId.value = 'enroll'; error.value = ''; notice.value = '';
  try {
    await api.post(`/courses/${encodeURIComponent(course.value.id)}/enroll`);
    enrolled.value = true;
    notice.value = 'Enrollment saved to MySQL. You can now record lesson completion.';
  } catch (cause) { error.value = errorMessage(cause); }
  finally { actionId.value = ''; }
}
async function complete(lesson: Lesson) {
  actionId.value = lesson.id; error.value = ''; notice.value = '';
  try {
    await api.post(`/lessons/${encodeURIComponent(lesson.id)}/complete`);
    completed.value = new Set([...completed.value, lesson.id]);
    notice.value = `“${lesson.title}” is complete. Progress was saved to MySQL.`;
  } catch (cause) { error.value = errorMessage(cause); }
  finally { actionId.value = ''; }
}
watch(() => route.params.id, load);
onMounted(load);
</script>

<template>
  <section aria-labelledby="course-title">
    <RouterLink class="back-link" to="/courses">← Course catalogue</RouterLink>
    <div v-if="loading" class="state-panel" role="status"><span class="spinner" aria-hidden="true"></span>Loading course and lessons…</div>
    <template v-else-if="course">
      <div class="detail-hero">
        <div><span class="badge">{{ course.level }}</span><h1 id="course-title">{{ course.title }}</h1><p class="hero-tagline">{{ course.tagline }}</p><p>{{ course.description }}</p></div>
        <div class="detail-actions">
          <span class="muted">{{ course.lessonCount }} lessons · {{ course.ownerName }}</span>
          <button v-if="user?.role === 'STUDENT'" class="button button-primary" type="button" :disabled="enrolled || actionId === 'enroll'" @click="enroll">
            {{ enrolled ? 'Enrolled' : actionId === 'enroll' ? 'Enrolling…' : 'Enroll in course' }}
          </button>
          <RouterLink v-else-if="!user" class="button button-primary" to="/login">Sign in to enroll</RouterLink>
        </div>
      </div>
      <p v-if="notice" class="alert alert-success" role="status">{{ notice }}</p>
      <p v-if="error" class="alert alert-error" role="alert">{{ error }}</p>
      <div class="lesson-heading"><h2>Course lessons</h2><span>{{ completed.size }} completed in this session</span></div>
      <div v-if="!lessons.length" class="state-panel">This course has no published lessons yet.</div>
      <ol v-else class="lesson-list">
        <li v-for="lesson in lessons" :key="lesson.id" class="lesson-item">
          <details>
            <summary><span class="lesson-position">{{ String(lesson.position).padStart(2, '0') }}</span><span><strong>{{ lesson.title }}</strong><small>{{ lesson.type }} · {{ lesson.minutes }} min · {{ lesson.moduleId }}</small></span><span class="lesson-open">Read lesson</span></summary>
            <div class="lesson-content"><p>{{ lesson.content }}</p>
              <button v-if="user?.role === 'STUDENT' && enrolled" class="button button-quiet" type="button" :disabled="completed.has(lesson.id) || actionId === lesson.id" @click="complete(lesson)">
                {{ completed.has(lesson.id) ? 'Completed ✓' : actionId === lesson.id ? 'Saving…' : 'Mark lesson complete' }}
              </button>
            </div>
          </details>
        </li>
      </ol>
    </template>
    <div v-else class="state-panel" role="alert"><h1 id="course-title">Course unavailable</h1><p>{{ error }}</p><button class="button button-primary" type="button" @click="load">Try again</button></div>
  </section>
</template>
