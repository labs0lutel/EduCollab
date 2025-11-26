<template>
  <div class="border-t border-white/10 pt-8">
    <h3 class="text-xl font-semibold text-white mb-6">Вехи проекта</h3>

    <!-- Create Milestone Form -->
    <div class="mb-8 rounded-2xl border border-white/10 bg-white/5 p-6">
      <h4 class="text-lg font-medium text-white mb-4">Добавить веху</h4>
      <form class="space-y-4" @submit.prevent="handleCreateMilestone">
        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <label class="block text-sm font-medium text-white/80 mb-2">Название вехи</label>
            <input
              v-model="milestoneForm.name"
              type="text"
              required
              class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="Название вехи"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-white/80 mb-2">Срок выполнения</label>
            <input
              v-model="milestoneForm.dueDate"
              type="date"
              class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-white/80 mb-2">Описание</label>
          <textarea
            v-model="milestoneForm.description"
            rows="3"
            class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
            placeholder="Описание вехи (необязательно)"
          />
        </div>
        <div class="flex justify-end">
          <button
            type="submit"
            :disabled="milestoneSubmitting"
            class="rounded-full bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-white/20"
          >
            <span v-if="milestoneSubmitting" class="animate-spin">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            </span>
            <span v-else>Добавить веху</span>
          </button>
        </div>
      </form>
    </div>

    <!-- Milestones List -->
    <div v-if="milestonesLoading" class="flex justify-center py-8">
      <div class="animate-spin">
        <svg class="h-6 w-6 text-white/50" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      </div>
    </div>
    <div v-else-if="milestones.length === 0" class="text-center py-8 text-white/60">
      Пока нет вех. Добавьте первую веху выше.
    </div>
    <div v-else class="space-y-4">
      <div
        v-for="milestone in milestones"
        :key="milestone.id"
        class="rounded-2xl border border-white/10 bg-white/5 p-6"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="flex-1">
            <h4 class="text-lg font-medium text-white mb-2">{{ milestone.name }}</h4>
            <div class="flex items-center gap-2 mb-2">
              <span
                class="rounded-full px-2 py-1 text-xs font-medium"
                :class="{
                  'bg-blue-500/20 text-blue-400': milestone.status === 'PENDING',
                  'bg-yellow-500/20 text-yellow-400': milestone.status === 'IN_PROGRESS',
                  'bg-green-500/20 text-green-400': milestone.status === 'COMPLETED',
                  'bg-red-500/20 text-red-400': milestone.status === 'OVERDUE'
                }"
              >
                {{ milestone.status === 'PENDING' ? 'Ожидает' :
                   milestone.status === 'IN_PROGRESS' ? 'В работе' :
                   milestone.status === 'COMPLETED' ? 'Завершена' : 'Просрочена' }}
              </span>
              <span v-if="milestone.dueDate" class="text-xs text-white/50">
                Срок: {{ new Date(milestone.dueDate).toLocaleDateString('ru-RU') }}
              </span>
            </div>
            <p v-if="milestone.description" class="text-white/80 text-sm">{{ milestone.description }}</p>
          </div>
          <div class="flex gap-2">
            <button
              @click="openProgressModal(milestone)"
              class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
              title="Управление прогрессом"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </button>
            <button
              @click="startEditMilestone(milestone)"
              class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
              title="Редактировать"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              @click="handleDeleteMilestone(milestone.id)"
              class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-red-400"
              title="Удалить"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="mb-4">
          <div class="flex justify-between text-xs text-white/70 mb-1">
            <span>Прогресс</span>
            <span>{{ milestone.progressEntriesCount || 0 }} записей</span>
          </div>
          <div class="w-full bg-white/10 rounded-full h-2">
            <div
              class="bg-primary-500 h-2 rounded-full transition-all duration-300"
              :style="{ width: '0%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Milestone Modal -->
    <div v-if="editingMilestone" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-md rounded-3xl border border-white/10 bg-gray-800 p-8">
        <h2 class="text-xl font-semibold text-white">Редактировать веху</h2>
        <form class="mt-6 space-y-4" @submit.prevent="handleUpdateMilestone">
          <div>
            <label class="text-sm font-medium text-white/80">Название вехи</label>
            <input
              v-model="editMilestoneForm.name"
              type="text"
              required
              class="w-full mt-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </div>
          <div>
            <label class="text-sm font-medium text-white/80">Срок выполнения</label>
            <input
              v-model="editMilestoneForm.dueDate"
              type="date"
              class="w-full mt-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </div>
          <div>
            <label class="text-sm font-medium text-white/80">Описание</label>
            <textarea
              v-model="editMilestoneForm.description"
              rows="3"
              class="w-full mt-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </div>
          <div>
            <label class="text-sm font-medium text-white/80">Статус</label>
            <select
              v-model="editMilestoneForm.status"
              class="w-full mt-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
            >
              <option value="PENDING">Ожидает</option>
              <option value="IN_PROGRESS">В работе</option>
              <option value="COMPLETED">Завершена</option>
              <option value="OVERDUE">Просрочена</option>
            </select>
          </div>
          <div class="flex gap-3">
            <button
              type="button"
              @click="cancelEditMilestone"
              class="flex-1 rounded-full border border-white/20 px-4 py-3 text-sm text-white/80 transition hover:border-white/40"
            >
              Отмена
            </button>
            <button
              type="submit"
              :disabled="milestoneSubmitting"
              class="flex-1 rounded-full bg-primary-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-white/20"
            >
              <span v-if="milestoneSubmitting" class="animate-spin">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              </span>
              <span v-else>Сохранить</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Progress Modal -->
    <div v-if="progressModalMilestone" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/10 bg-gray-800 p-8">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-semibold text-white">Прогресс: {{ progressModalMilestone.name }}</h2>
          <button
            @click="closeProgressModal"
            class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Add Progress Entry Form -->
        <div class="mb-8 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h4 class="text-lg font-medium text-white mb-4">Добавить запись прогресса</h4>
          <form class="space-y-4" @submit.prevent="handleCreateProgressEntry">
            <div>
              <label class="block text-sm font-medium text-white/80 mb-2">Описание прогресса</label>
              <textarea
                v-model="progressForm.description"
                rows="3"
                required
                class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
                placeholder="Опишите достигнутый прогресс..."
              />
            </div>
            <div class="grid gap-4 md:grid-cols-2">
              <div>
                <label class="block text-sm font-medium text-white/80 mb-2">Процент выполнения (0-100)</label>
                <input
                  v-model.number="progressForm.progress"
                  type="number"
                  min="0"
                  max="100"
                  class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="0"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-white/80 mb-2">Статус</label>
                <select
                  v-model="progressForm.status"
                  class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
                >
                  <option value="">Без статуса</option>
                  <option value="STARTED">Начато</option>
                  <option value="UPDATED">Обновлено</option>
                  <option value="COMPLETED">Завершено</option>
                </select>
              </div>
            </div>
            <div class="flex justify-end">
              <button
                type="submit"
                :disabled="progressSubmitting"
                class="rounded-full bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-white/20"
              >
                <span v-if="progressSubmitting" class="animate-spin">
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                </span>
                <span v-else>Добавить запись</span>
              </button>
            </div>
          </form>
        </div>

        <!-- Progress Entries List -->
        <div v-if="progressEntriesLoading" class="flex justify-center py-8">
          <div class="animate-spin">
            <svg class="h-6 w-6 text-white/50" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
          </div>
        </div>
        <div v-else-if="progressEntries.length === 0" class="text-center py-8 text-white/60">
          Пока нет записей прогресса. Добавьте первую запись выше.
        </div>
        <div v-else class="space-y-4">
          <div
            v-for="entry in progressEntries"
            :key="entry.id"
            class="rounded-2xl border border-white/10 bg-white/5 p-4"
          >
            <div class="flex items-start justify-between">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white text-sm font-semibold">
                  {{ entry.user?.firstName[0] }}{{ entry.user?.lastName[0] }}
                </div>
                <div>
                  <div class="font-medium text-white">{{ entry.user?.firstName }} {{ entry.user?.lastName }}</div>
                  <div class="flex items-center gap-2">
                    <span v-if="entry.progress !== null" class="text-xs text-white/70">
                      {{ entry.progress }}%
                    </span>
                    <span v-if="entry.status" class="text-xs text-white/70">
                      {{ entry.status === 'STARTED' ? 'Начато' : entry.status === 'UPDATED' ? 'Обновлено' : 'Завершено' }}
                    </span>
                    <span class="text-xs text-white/50">{{ new Date(entry.createdAt).toLocaleString('ru-RU') }}</span>
                  </div>
                </div>
              </div>
              <button
                v-if="entry.userId === currentUserId"
                @click="handleDeleteProgressEntry(entry.id)"
                class="text-white/60 hover:text-red-400 transition"
                title="Удалить запись"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
            <p class="mt-3 text-white/90">{{ entry.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import type { MilestoneDto, CreateMilestoneDto, ProgressEntryDto, CreateProgressEntryDto } from '@educollab/api-types';
import { fetchMilestones, createMilestone, updateMilestone, deleteMilestone } from '@/services/milestones';
import { fetchProgressEntries, createProgressEntry, deleteProgressEntry } from '@/services/progress';
import { useSessionStore } from '@/stores/session';
import { storeToRefs } from 'pinia';

interface Props {
  projectId: string;
}

const props = defineProps<Props>();

const sessionStore = useSessionStore();
const { profile } = storeToRefs(sessionStore);

const currentUserId = computed(() => profile.value?.id);

const milestones = ref<MilestoneDto[]>([]);
const milestonesLoading = ref(false);
const milestoneSubmitting = ref(false);

const milestoneForm = reactive<CreateMilestoneDto>({
  name: '',
  description: '',
  dueDate: '',
  status: 'PENDING'
});

const editingMilestone = ref<MilestoneDto | null>(null);
const editMilestoneForm = reactive<CreateMilestoneDto>({
  name: '',
  description: '',
  dueDate: '',
  status: 'PENDING'
});

const progressModalMilestone = ref<MilestoneDto | null>(null);
const progressEntries = ref<ProgressEntryDto[]>([]);
const progressEntriesLoading = ref(false);
const progressSubmitting = ref(false);

const progressForm = reactive<CreateProgressEntryDto>({
  description: '',
  progress: undefined,
  status: undefined
});

// Load milestones when component mounts
async function loadMilestones() {
  milestonesLoading.value = true;
  try {
    milestones.value = await fetchMilestones(props.projectId);
  } catch (error) {
    console.error('Failed to load milestones:', error);
  } finally {
    milestonesLoading.value = false;
  }
}

// Create milestone
async function handleCreateMilestone() {
  milestoneSubmitting.value = true;
  try {
    const payload: CreateMilestoneDto = {
      name: milestoneForm.name,
      description: milestoneForm.description?.trim() || undefined,
      dueDate: milestoneForm.dueDate || undefined,
      status: milestoneForm.status
    };
    await createMilestone(props.projectId, payload);
    milestoneForm.name = '';
    milestoneForm.description = '';
    milestoneForm.dueDate = '';
    milestoneForm.status = 'PENDING';
    await loadMilestones();
  } catch (error) {
    console.error('Failed to create milestone:', error);
  } finally {
    milestoneSubmitting.value = false;
  }
}

// Edit milestone
function startEditMilestone(milestone: MilestoneDto) {
  editingMilestone.value = milestone;
  editMilestoneForm.name = milestone.name;
  editMilestoneForm.description = milestone.description || '';
  editMilestoneForm.dueDate = milestone.dueDate ? new Date(milestone.dueDate).toISOString().split('T')[0] : '';
  editMilestoneForm.status = milestone.status;
}

function cancelEditMilestone() {
  editingMilestone.value = null;
  editMilestoneForm.name = '';
  editMilestoneForm.description = '';
  editMilestoneForm.dueDate = '';
  editMilestoneForm.status = 'PENDING';
}

async function handleUpdateMilestone() {
  if (!editingMilestone.value) return;

  milestoneSubmitting.value = true;
  try {
    const payload: Partial<CreateMilestoneDto> = {
      name: editMilestoneForm.name,
      description: editMilestoneForm.description?.trim() || undefined,
      dueDate: editMilestoneForm.dueDate || undefined,
      status: editMilestoneForm.status
    };
    await updateMilestone(props.projectId, editingMilestone.value.id, payload);
    cancelEditMilestone();
    await loadMilestones();
  } catch (error) {
    console.error('Failed to update milestone:', error);
  } finally {
    milestoneSubmitting.value = false;
  }
}

// Delete milestone
async function handleDeleteMilestone(milestoneId: string) {
  if (!confirm('Вы уверены, что хотите удалить эту веху?')) return;

  try {
    await deleteMilestone(props.projectId, milestoneId);
    await loadMilestones();
  } catch (error) {
    console.error('Failed to delete milestone:', error);
  }
}

// Progress modal
async function openProgressModal(milestone: MilestoneDto) {
  progressModalMilestone.value = milestone;
  await loadProgressEntries(milestone.id);
}

function closeProgressModal() {
  progressModalMilestone.value = null;
  progressEntries.value = [];
  progressForm.description = '';
  progressForm.progress = undefined;
  progressForm.status = undefined;
}

async function loadProgressEntries(milestoneId: string) {
  progressEntriesLoading.value = true;
  try {
    progressEntries.value = await fetchProgressEntries(milestoneId);
  } catch (error) {
    console.error('Failed to load progress entries:', error);
  } finally {
    progressEntriesLoading.value = false;
  }
}

async function handleCreateProgressEntry() {
  if (!progressModalMilestone.value || !progressForm.description.trim()) return;

  progressSubmitting.value = true;
  try {
    const payload: CreateProgressEntryDto = {
      description: progressForm.description,
      progress: progressForm.progress || undefined,
      status: progressForm.status || undefined
    };
    await createProgressEntry(progressModalMilestone.value.id, payload);
    progressForm.description = '';
    progressForm.progress = undefined;
    progressForm.status = undefined;
    await loadProgressEntries(progressModalMilestone.value.id);
    await loadMilestones(); // Refresh milestone counts
  } catch (error) {
    console.error('Failed to create progress entry:', error);
  } finally {
    progressSubmitting.value = false;
  }
}

async function handleDeleteProgressEntry(entryId: string) {
  if (!progressModalMilestone.value) return;

  if (!confirm('Вы уверены, что хотите удалить эту запись прогресса?')) return;

  try {
    await deleteProgressEntry(progressModalMilestone.value.id, entryId);
    await loadProgressEntries(progressModalMilestone.value.id);
    await loadMilestones(); // Refresh milestone counts
  } catch (error) {
    console.error('Failed to delete progress entry:', error);
  }
}

// Load milestones on mount
loadMilestones();

// Expose load function for parent component
defineExpose({
  loadMilestones
});
</script>