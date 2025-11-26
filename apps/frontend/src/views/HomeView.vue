<template>
  <main class="mx-auto max-w-6xl px-6 py-16">
    <section class="grid gap-12 lg:grid-cols-2 lg:items-center">
      <div class="space-y-6">
        <span class="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/70">
          УЧЕБНЫЕ КОМАНДЫ
        </span>
        <h1 class="text-5xl font-semibold tracking-tight text-white drop-shadow">
          Создавайте, исследуйте и доводите учебные проекты до совершенства
        </h1>
        <p class="text-lg leading-relaxed text-white/70">
          EduCollab соединяет студентов, преподавателей и менторов в единой платформе, где идеи
          превращаются в живые проекты. Формируйте команды, отслеживайте прогресс, делитесь инсайтами
          в среде с премиальным, вдохновляющим дизайном.
        </p>
        <div class="flex flex-wrap gap-3">
          <RouterLink
            :to="primaryCta"
            class="rounded-full bg-primary-500 px-5 py-2 text-sm font-medium text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400"
          >
            {{ primaryLabel }}
          </RouterLink>
          <RouterLink
            :to="secondaryCta"
            class="rounded-full border border-white/20 px-5 py-2 text-sm text-white/80 transition hover:border-white/40 hover:text-white"
          >
            {{ secondaryLabel }}
          </RouterLink>
        </div>
      </div>
      <div class="relative">
        <div class="absolute -left-8 -top-8 h-40 w-40 rounded-full bg-primary-500/40 blur-3xl" />
        <div class="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/10 to-white/5" />
        <div
          class="relative rounded-3xl border border-white/10 bg-white/5 p-8 shadow-glass backdrop-blur-2xl"
        >
          <h2 class="text-xl font-medium text-white">Команда будущего семестра</h2>
          <p class="mt-2 text-sm text-white/70">AI Lab · Куратор: Анна Смирнова</p>
          <div class="mt-6 space-y-4">
            <div
              class="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-sm text-white/80"
            >
              <span>Концепт и исследование</span>
              <span class="text-white">62%</span>
            </div>
            <div
              class="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-sm text-white/80"
            >
              <span>Прототипирование</span>
              <span class="text-white">45%</span>
            </div>
            <div
              class="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-sm text-white/80"
            >
              <span>Тестирование</span>
              <span class="text-white">25%</span>
            </div>
          </div>
          <RouterLink
            :to="primaryCta"
            class="mt-8 block w-full rounded-full bg-white/90 py-3 text-center text-sm font-medium text-surface transition hover:bg-white"
          >
            Перейти к проекту
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="mt-20 space-y-8">
      <div class="flex items-end justify-between">
        <div>
          <h2 class="text-3xl font-semibold text-white">Новые проекты</h2>
          <p class="mt-2 text-sm text-white/60">Премиальные идеи от лучших команд кампуса.</p>
        </div>
        <RouterLink to="/projects" class="text-sm text-primary-300 hover:text-primary-200">
          Смотреть все
        </RouterLink>
      </div>
      <ProjectSpotlight />
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import ProjectSpotlight from '@/components/ProjectSpotlight.vue';
import { useSessionStore } from '@/stores/session';
import { storeToRefs } from 'pinia';

const sessionStore = useSessionStore();
const { isAuthenticated } = storeToRefs(sessionStore);

const primaryCta = computed(() =>
  isAuthenticated.value ? { name: 'projects' } : { name: 'register' }
);
const secondaryCta = computed(() =>
  isAuthenticated.value ? { name: 'insights' } : { name: 'login' }
);
const primaryLabel = computed(() =>
  isAuthenticated.value ? 'Мои проекты' : 'Создать аккаунт'
);
const secondaryLabel = computed(() =>
  isAuthenticated.value ? 'Перейти к аналитике' : 'У меня уже есть аккаунт'
);
</script>

