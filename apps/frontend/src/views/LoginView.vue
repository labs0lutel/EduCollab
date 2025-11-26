<template>
  <main class="mx-auto flex gap-8 min-h-[calc(100vh-120px)] max-w-5xl items-center px-6">
    <section
      class="hidden flex-1 flex-col justify-center rounded-3xl border border-white/5 bg-gradient-to-br from-white/10 to-white/5 p-12 text-white shadow-glass backdrop-blur-2xl lg:flex"
    >
      <span class="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/70">
        Добро пожаловать
      </span>
      <h1 class="mt-6 text-4xl font-semibold leading-tight text-white">
        Вернитесь к своим командам, вдохновляйте и доводите проекты до совершенства.
      </h1>
      <p class="mt-4 text-sm text-white/70">
        В EduCollab вы можете отслеживать прогресс каждой инициативы, делиться инсайтами и получать
        экспертную поддержку. Обновлённый дашборд мгновенно покажет, где требуется ваше внимание.
      </p>
    </section>

    <section class="flex-1 rounded-3xl border border-white/10 bg-white/5 p-8 text-white backdrop-blur-2xl">
      <header class="space-y-2">
        <h2 class="text-3xl font-semibold">Войти</h2>
        <p class="text-sm text-white/70">
          Используйте корпоративную почту или аккаунт EduCollab, чтобы продолжить.
        </p>
      </header>

      <form class="mt-8 space-y-6" @submit.prevent="handleSubmit">
        <div class="space-y-2">
          <label class="text-sm font-medium text-white/80" for="email">Email</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            required
            autocomplete="email"
            class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
            placeholder="name@university.edu"
          />
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium text-white/80" for="password">Пароль</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            required
            autocomplete="current-password"
            class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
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
          <span v-else>Продолжить</span>
        </button>
      </form>

      <footer class="mt-8 text-sm text-white/60">
        Нет аккаунта?
        <RouterLink class="text-primary-200 hover:text-primary-100" :to="{ name: 'register' }">
          Зарегистрироваться
        </RouterLink>
      </footer>
    </section>
  </main>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter, useRoute, RouterLink } from 'vue-router';
import { isAxiosError } from 'axios';
import type { LoginPayload } from '@educollab/api-types';
import { useSessionStore } from '@/stores/session';

const router = useRouter();
const route = useRoute();
const sessionStore = useSessionStore();

const form = reactive<LoginPayload>({
  email: '',
  password: ''
});

const loading = ref(false);
const errorMessage = ref('');

async function handleSubmit() {
  loading.value = true;
  errorMessage.value = '';
  try {
    await sessionStore.login(form);
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/projects';
    router.push(redirect);
  } catch (error) {
    if (isAxiosError(error)) {
      errorMessage.value =
        (error.response?.data as { message?: string })?.message ??
        'Не удалось войти. Проверьте данные и попробуйте снова.';
    } else {
      errorMessage.value = 'Не удалось войти. Проверьте данные и попробуйте снова.';
    }
  } finally {
    loading.value = false;
  }
}
</script>

