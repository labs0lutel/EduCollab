<template>
  <main class="mx-auto flex gap-8 min-h-[calc(100vh-120px)] max-w-5xl items-center px-6">
    <section
      class="hidden flex-1 flex-col justify-center rounded-3xl border border-white/5 bg-gradient-to-br from-primary-400/20 via-white/5 to-white/5 p-12 text-white shadow-glass backdrop-blur-2xl lg:flex"
    >
      <span class="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/70">
        Создайте пространство
      </span>
      <h1 class="mt-6 text-4xl font-semibold leading-tight text-white">
        Присоединяйтесь к сообществу, которое превращает учебные идеи в реальные проекты.
      </h1>
      <p class="mt-4 text-sm text-white/70">
        EduCollab помогает строить команды, получать наставничество и визуализировать прогресс.
        Добавьте свою роль — студент, преподаватель или ментор — и начните коллаборацию с первых
        минут.
      </p>
    </section>

    <section class="flex-1 rounded-3xl border border-white/10 bg-white/5 p-8 text-white backdrop-blur-2xl">
      <header class="space-y-2">
        <h2 class="text-3xl font-semibold">Регистрация</h2>
        <p class="text-sm text-white/70">
          Пожалуйста, укажите основные данные, чтобы настроить профиль и подобрать персональные
          рекомендации.
        </p>
      </header>

      <form class="mt-8 space-y-6" @submit.prevent="handleSubmit">
        <div class="grid gap-4 md:grid-cols-2">
          <div class="space-y-2">
            <label class="text-sm font-medium text-white/80" for="firstName">Имя</label>
            <input
              id="firstName"
              v-model="form.firstName"
              type="text"
              required
              autocomplete="given-name"
              class="w-full rounded-2xl border border-white/10 bg-gray-800 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="Анна"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-white/80" for="lastName">Фамилия</label>
            <input
              id="lastName"
              v-model="form.lastName"
              type="text"
              required
              autocomplete="family-name"
              class="w-full rounded-2xl border border-white/10 bg-gray-800 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="Смирнова"
            />
          </div>
        </div>

        <div class="space-y-2">
          <label class="text-sm font-medium text-white/80" for="email">Email</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            required
            autocomplete="email"
            class="w-full rounded-2xl border border-white/10 bg-gray-800 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
            placeholder="name@university.edu"
          />
        </div>

        <div class="space-y-2">
          <label class="text-sm font-medium text-white/80" for="role">Роль</label>
          <select
            id="role"
            v-model="form.role"
            class="w-full appearance-none rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-black transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
          >
            <option value="STUDENT">Студент</option>
            <option value="MENTOR">Ментор</option>
            <option value="TEACHER">Преподаватель</option>
          </select>
        </div>

        <div class="space-y-2">
          <label class="text-sm font-medium text-white/80" for="password">Пароль</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            required
            autocomplete="new-password"
            minlength="8"
            class="w-full rounded-2xl border border-white/10 bg-gray-800 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
            placeholder="Минимум 8 символов"
          />
        </div>

        <p v-if="errorMessage" class="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {{ errorMessage }}
        </p>

        <button
          type="submit"
          :disabled="loading"
          class="flex w-full items-center justify-center rounded-full bg-primary-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-white/20"
        >
          <span v-if="loading" class="animate-spin text-white/70">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
          </span>
          <span v-else>Создать аккаунт</span>
        </button>
      </form>

      <footer class="mt-8 text-sm text-white/60">
        Уже зарегистрированы?
        <RouterLink class="text-primary-200 hover:text-primary-100" :to="{ name: 'login' }">
          Войти
        </RouterLink>
      </footer>
    </section>
  </main>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { isAxiosError } from 'axios';
import type { RegisterPayload } from '@educollab/api-types';
import { useSessionStore } from '@/stores/session';

const router = useRouter();
const sessionStore = useSessionStore();

const form = reactive<RegisterPayload>({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'STUDENT'
});

const loading = ref(false);
const errorMessage = ref('');

async function handleSubmit() {
  loading.value = true;
  errorMessage.value = '';
  try {
    await sessionStore.register(form);
    router.push({ name: 'projects' });
  } catch (error) {
    if (isAxiosError(error)) {
      errorMessage.value =
        (error.response?.data as { message?: string })?.message ??
        'Регистрация не удалась. Попробуйте позже.';
    } else {
      errorMessage.value = 'Регистрация не удалась. Попробуйте позже.';
    }
  } finally {
    loading.value = false;
  }
}
</script>

