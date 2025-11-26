<template>
  <main class="mx-auto max-w-4xl px-6 py-16 text-white">
    <header class="space-y-4">
      <h1 class="text-4xl font-semibold">Профиль</h1>
      <p class="text-white/70">
        Управляйте своей информацией и приглашениями в команды.
      </p>
    </header>

    <!-- User Profile Section -->
    <section class="mt-8 rounded-3xl border border-white/10 bg-white/5 p-8">
      <h2 class="text-xl font-semibold mb-6">Информация о пользователе</h2>
      <div v-if="loading" class="flex justify-center py-8">
        <div class="animate-spin">
          <svg class="h-8 w-8 text-white/50" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </div>
      </div>
      <div v-else-if="user" class="space-y-4">
        <div class="flex items-center gap-4">
          <div class="h-16 w-16 rounded-full bg-primary-500 flex items-center justify-center text-white text-xl font-semibold">
            {{ user.firstName?.[0] }}{{ user.lastName?.[0] }}
          </div>
          <div>
            <h3 class="text-2xl font-semibold">{{ user.firstName }} {{ user.lastName }}</h3>
            <p class="text-white/70">{{ user.email }}</p>
            <p class="text-sm text-white/50">{{ getRoleLabel(user.role) }}</p>
          </div>
        </div>
        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <label class="text-sm font-medium text-white/80">Дата регистрации</label>
            <p class="text-white">{{ new Date(user.createdAt).toLocaleDateString('ru-RU') }}</p>
          </div>
          <div>
            <label class="text-sm font-medium text-white/80">Последнее обновление</label>
            <p class="text-white">{{ new Date(user.updatedAt).toLocaleDateString('ru-RU') }}</p>
          </div>
        </div>
      </div>
    </section>

  </main>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { isAxiosError } from 'axios';
import type { UserProfileDto, UserRole } from '@educollab/api-types';
import { fetchMe } from '@/services/users';

const user = ref<UserProfileDto | null>(null);
const loading = ref(false);

function getRoleLabel(role: UserRole | string): string {
  switch (role) {
    case 'STUDENT': return 'Студент';
    case 'MENTOR': return 'Ментор';
    case 'TEACHER': return 'Преподаватель';
    case 'ADMIN': return 'Администратор';
    case 'OWNER': return 'Владелец';
    case 'ADMIN': return 'Администратор';
    case 'MEMBER': return 'Участник';
    default: return role;
  }
}

async function loadUserProfile() {
  loading.value = true;
  try {
    user.value = await fetchMe();
  } catch (error) {
    console.error('Failed to load user profile:', error);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadUserProfile();
});
</script>