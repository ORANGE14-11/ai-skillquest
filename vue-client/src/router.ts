import { createRouter, createWebHistory } from 'vue-router';
import LoginView from './views/LoginView.vue';
import CoursesView from './views/CoursesView.vue';
import CourseDetailView from './views/CourseDetailView.vue';
import CourseCreateView from './views/CourseCreateView.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/courses' },
    { path: '/login', component: LoginView },
    { path: '/courses', component: CoursesView },
    { path: '/courses/:id', component: CourseDetailView },
    { path: '/teacher/courses/new', component: CourseCreateView },
    { path: '/:pathMatch(.*)*', redirect: '/courses' },
  ],
  scrollBehavior: () => ({ top: 0 }),
});
