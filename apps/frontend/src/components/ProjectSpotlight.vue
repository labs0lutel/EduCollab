<template>
  <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
    <article
      v-for="project in projects"
      :key="project.id"
      class="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-white/30 hover:bg-white/10"
    >
      <div class="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-white/50">
        <span>{{ project.category }}</span>
        <span>{{ project.timeline }}</span>
      </div>
      <h3 class="mt-4 text-xl font-semibold text-white transition group-hover:text-white">
        {{ project.title }}
      </h3>
      <p class="mt-3 text-sm text-white/70">
        {{ project.description }}
      </p>
      <div class="mt-6 flex items-center gap-2 text-xs text-white/60">
        <span
          v-for="tag in project.tags"
          :key="tag"
          class="rounded-full bg-white/10 px-3 py-1"
        >
          {{ tag }}
        </span>
      </div>
      <div class="mt-6 flex items-center justify-between text-xs text-white/60">
        <span>Прогресс</span>
        <span class="text-white">{{ project.progress }}%</span>
      </div>
      <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          class="h-full rounded-full bg-gradient-to-r from-primary-400 to-primary-200"
          :style="{ width: `${project.progress}%` }"
        />
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  timeline: string;
  progress: number;
  tags: string[];
}

const projects: Project[] = [
  {
    id: 1,
    title: 'Immersive Campus',
    description: 'AR-платформа для виртуальных лабораторий и совместного обучения в реальном времени.',
    category: 'XR',
    timeline: '8 недель',
    progress: 72,
    tags: ['AR', 'UX', 'Образование']
  },
  {
    id: 2,
    title: 'Green Grid',
    description: 'AI-решение для оптимизации энергопотребления кампуса и снижения углеродного следа.',
    category: 'AI',
    timeline: '12 недель',
    progress: 54,
    tags: ['AI', 'Data', 'Sustainability']
  },
  {
    id: 3,
    title: 'Mentor Pulse',
    description:
      'Панель для менторов с аналитикой вовлеченности студентов и рекомендациями по поддержке.',
    category: 'Analytics',
    timeline: '6 недель',
    progress: 38,
    tags: ['Analytics', 'Product Design']
  }
];
</script>

