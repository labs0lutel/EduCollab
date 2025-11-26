import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { storeToRefs } from 'pinia';
import HomeView from '@/views/HomeView.vue';
import { useSessionStore } from '@/stores/session';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/projects',
    name: 'projects',
    component: () => import('@/views/ProjectsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/teams',
    name: 'teams',
    component: () => import('@/views/TeamsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/insights',
    name: 'insights',
    component: () => import('@/views/InsightsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/views/ProfileView.vue'),
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach(async (to) => {
  const sessionStore = useSessionStore();
  const { isAuthenticated } = storeToRefs(sessionStore);
  await sessionStore.ensureInitialized();

  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return {
      name: 'login',
      query: to.fullPath !== '/' ? { redirect: to.fullPath } : undefined
    };
  }

  if (to.meta.requiresGuest && isAuthenticated.value) {
    return { name: 'home' };
  }

  return true;
});

export default router;
