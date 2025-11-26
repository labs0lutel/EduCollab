<template>
  <main class="mx-auto max-w-6xl px-6 py-16 text-white">
    <header class="space-y-4">
      <h1 class="text-4xl font-semibold">Аналитика</h1>
      <p class="text-white/70">
        Отчёты, инсайты и рекомендации на основе данных платформы.
      </p>
    </header>

    <!-- Statistics Cards -->
    <section v-if="!loading" class="mt-12 grid gap-6 md:grid-cols-3">
      <div class="rounded-3xl border border-white/10 bg-white/5 p-6">
        <div class="flex items-center gap-4">
          <div class="rounded-full bg-blue-500/20 p-3">
            <svg class="h-6 w-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          </div>
          <div>
            <p class="text-sm text-white/60">Всего пользователей</p>
            <p class="text-2xl font-semibold text-white">{{ analytics.totalUsers }}</p>
          </div>
        </div>
      </div>

      <div class="rounded-3xl border border-white/10 bg-white/5 p-6">
        <div class="flex items-center gap-4">
          <div class="rounded-full bg-green-500/20 p-3">
            <svg class="h-6 w-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <p class="text-sm text-white/60">Всего проектов</p>
            <p class="text-2xl font-semibold text-white">{{ analytics.totalProjects }}</p>
          </div>
        </div>
      </div>

      <div class="rounded-3xl border border-white/10 bg-white/5 p-6">
        <div class="flex items-center gap-4">
          <div class="rounded-full bg-purple-500/20 p-3">
            <svg class="h-6 w-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <p class="text-sm text-white/60">Всего команд</p>
            <p class="text-2xl font-semibold text-white">{{ analytics.totalTeams }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Charts Section -->
    <section v-if="!loading" class="mt-12 grid gap-6 lg:grid-cols-2">
      <!-- Role Distribution Chart -->
      <div class="rounded-3xl border border-white/10 bg-white/5 p-6">
        <h3 class="text-xl font-semibold text-white mb-6">Распределение по ролям</h3>
        <div class="h-80">
          <Pie :data="roleChartData" :options="chartOptions" />
        </div>
      </div>

      <!-- Platform Metrics Chart -->
      <div class="rounded-3xl border border-white/10 bg-white/5 p-6">
        <h3 class="text-xl font-semibold text-white mb-6">Метрики платформы</h3>
        <div class="h-80">
          <Bar :data="metricsChartData" :options="chartOptions" />
        </div>
      </div>
    </section>

    <!-- Loading State -->
    <section v-if="loading" class="mt-12 flex justify-center py-12">
      <div class="animate-spin">
        <svg class="h-8 w-8 text-white/50" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      </div>
    </section>

    <!-- Error State -->
    <section v-if="error" class="mt-12 rounded-3xl border border-red-500/20 bg-red-500/5 p-12 text-center">
      <p class="text-red-400">{{ error }}</p>
      <button
        @click="loadAnalytics"
        class="mt-4 rounded-full bg-red-500/20 px-6 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/30"
      >
        Попробовать снова
      </button>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { Pie, Bar } from 'vue-chartjs';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import type { AnalyticsDto } from '@educollab/api-types';
import { fetchAnalytics } from '@/services/analytics';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const analytics = ref<AnalyticsDto>({
  totalUsers: 0,
  totalProjects: 0,
  totalTeams: 0,
  roleDistribution: {
    STUDENT: 0,
    MENTOR: 0,
    TEACHER: 0,
    ADMIN: 0,
  },
});
const loading = ref(false);
const error = ref<string | null>(null);

const roleChartData = computed(() => ({
  labels: ['Студенты', 'Менторы', 'Преподаватели', 'Администраторы'],
  datasets: [
    {
      data: [
        analytics.value.roleDistribution.STUDENT,
        analytics.value.roleDistribution.MENTOR,
        analytics.value.roleDistribution.TEACHER,
        analytics.value.roleDistribution.ADMIN,
      ],
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)', // blue
        'rgba(16, 185, 129, 0.8)', // green
        'rgba(139, 69, 19, 0.8)', // brown
        'rgba(168, 85, 247, 0.8)', // purple
      ],
      borderColor: [
        'rgba(59, 130, 246, 1)',
        'rgba(16, 185, 129, 1)',
        'rgba(139, 69, 19, 1)',
        'rgba(168, 85, 247, 1)',
      ],
      borderWidth: 1,
    },
  ],
}));

const metricsChartData = computed(() => ({
  labels: ['Пользователи', 'Проекты', 'Команды'],
  datasets: [
    {
      label: 'Количество',
      data: [analytics.value.totalUsers, analytics.value.totalProjects, analytics.value.totalTeams],
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(168, 85, 247, 0.8)',
      ],
      borderColor: [
        'rgba(59, 130, 246, 1)',
        'rgba(16, 185, 129, 1)',
        'rgba(168, 85, 247, 1)',
      ],
      borderWidth: 1,
    },
  ],
}));

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        color: 'rgba(255, 255, 255, 0.8)',
      },
    },
  },
  scales: {
    y: {
      ticks: {
        color: 'rgba(255, 255, 255, 0.8)',
      },
      grid: {
        color: 'rgba(255, 255, 255, 0.1)',
      },
    },
    x: {
      ticks: {
        color: 'rgba(255, 255, 255, 0.8)',
      },
      grid: {
        color: 'rgba(255, 255, 255, 0.1)',
      },
    },
  },
};

async function loadAnalytics() {
  loading.value = true;
  error.value = null;
  try {
    analytics.value = await fetchAnalytics();
  } catch (err) {
    console.error('Failed to load analytics:', err);
    error.value = 'Не удалось загрузить аналитику. Попробуйте позже.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadAnalytics();
});
</script>

