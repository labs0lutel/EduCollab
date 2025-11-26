<template>
  <div class="min-h-screen bg-surface text-white">
    <header class="relative overflow-hidden border-b border-white/5 bg-white/5 backdrop-blur-xl">
      <nav class="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div class="flex items-center gap-2">
          <div class="h-8 w-8 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600" />
          <span class="text-lg font-semibold tracking-tight text-white">EduCollab</span>
        </div>
        <div class="flex items-center gap-6 text-sm text-white/80">
          <RouterLink to="/" class="hover:text-white transition-colors">Проекты</RouterLink>
          <RouterLink to="/teams" class="hover:text-white transition-colors">Команды</RouterLink>
          <RouterLink to="/insights" class="hover:text-white transition-colors">Аналитика</RouterLink>
        </div>
        <div class="flex items-center gap-3">
          <template v-if="!isAuthenticated">
            <RouterLink
              to="/login"
              class="rounded-full border border-white/20 px-4 py-2 text-sm text-white/90 transition hover:border-white/40 hover:text-white"
            >
              Войти
            </RouterLink>
            <RouterLink
              to="/register"
              class="rounded-full bg-white px-4 py-2 text-sm font-medium text-surface transition hover:bg-white/90"
            >
              Регистрация
            </RouterLink>
          </template>
          <template v-else>
            <div class="flex items-center gap-3 rounded-full border border-white/10 bg-white/10 px-4 py-2 cursor-pointer" @click="router.push({ name: 'profile' })">
              <div class="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-sm font-medium text-white">
                {{ initials }}
              </div>
              <div class="flex flex-col">
                <span class="text-sm font-medium text-white">{{ displayName }}</span>
                <span class="text-xs text-white/60">{{ roleLabel }}</span>
              </div>
              <button
                class="rounded-full border border-white/20 px-3 py-1 text-xs text-white/70 transition hover:border-white/40 hover:text-white"
                @click.stop="handleLogout"
              >
                Выйти
              </button>
            </div>
          </template>
        </div>
      </nav>
      <div class="absolute inset-x-0 top-full h-px bg-white/20" />
    </header>

    <RouterView />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter, RouterLink, RouterView } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useSessionStore } from '@/stores/session';

const sessionStore = useSessionStore();
const router = useRouter();

const { isAuthenticated, displayName, profile } = storeToRefs(sessionStore);

const initials = computed(() => {
  const value = profile.value;
  if (!value) return 'ED';
  const first = value.firstName?.[0] ?? '';
  const last = value.lastName?.[0] ?? '';
  return `${first}${last}`.toUpperCase() || 'ED';
});
const roleLabel = computed(() => {
  switch (profile.value?.role) {
    case 'MENTOR':
      return 'Ментор';
    case 'TEACHER':
      return 'Преподаватель';
    case 'ADMIN':
      return 'Администратор';
    default:
      return 'Студент';
  }
});

async function handleLogout() {
  await sessionStore.logout();
  router.push({ name: 'home' });
}
</script>

