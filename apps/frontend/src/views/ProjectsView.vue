<template>
  <main class="mx-auto max-w-6xl px-6 py-16 text-white">
    <header class="space-y-4">
      <h1 class="text-4xl font-semibold">Все проекты</h1>
      <p class="text-white/70">
        Просматривайте проекты сообщества: создавайте новые, редактируйте свои и отслеживайте прогресс.
      </p>
    </header>

    <!-- Create Project Form -->
    <section class="mt-8 rounded-3xl border border-white/10 bg-white/5 p-8">
      <h2 class="text-xl font-semibold">Создать новый проект</h2>
      <form class="mt-6 space-y-4" @submit.prevent="handleCreateProject">
        <div class="grid gap-4 md:grid-cols-2">
          <div class="space-y-2">
            <label class="text-sm font-medium text-white/80" for="name">Название проекта</label>
            <input
              id="name"
              v-model="createForm.name"
              type="text"
              required
              class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="Введите название проекта"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-white/80" for="description">Описание</label>
            <textarea
              id="description"
              v-model="createForm.description"
              rows="3"
              class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="Опишите проект (необязательно)"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-white/80" for="status">Статус</label>
            <select
              id="status"
              v-model="createForm.status"
              class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
            >
              <option value="ACTIVE">Активный</option>
              <option value="INACTIVE">Неактивный</option>
              <option value="COMPLETED">Завершен</option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-white/80" for="tags">Теги</label>
            <input
              id="tags"
              v-model="createForm.tagsString"
              type="text"
              class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="Теги через запятую (необязательно)"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-white/80" for="team">Команда</label>
            <select
              id="team"
              v-model="createForm.teamId"
              class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
            >
              <option value="">Без команды</option>
              <option v-for="team in teams" :key="team.id" :value="team.id">
                {{ team.name }}
              </option>
            </select>
          </div>
        </div>
        <div class="flex justify-end">
          <button
            type="submit"
            :disabled="createLoading"
            class="rounded-full bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-white/20"
          >
            <span v-if="createLoading" class="animate-spin">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            </span>
            <span v-else>Создать проект</span>
          </button>
        </div>
      </form>
    </section>

    <!-- Projects List -->
    <section class="mt-12">
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin">
          <svg class="h-8 w-8 text-white/50" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </div>
      </div>
      <div v-else-if="projects.length === 0" class="rounded-3xl border border-dashed border-white/20 bg-white/5 p-12 text-center text-white/60">
        <p>У вас пока нет проектов. Создайте свой первый проект выше.</p>
      </div>
      <div v-else class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="project in projects"
          :key="project.id"
          class="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-white/30 hover:bg-white/10"
        >
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-semibold text-white">{{ project.name }}</h3>
            <div class="flex gap-2">
              <button
                @click="openProjectDetails(project)"
                class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
                title="Просмотреть детали"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
              <button
                v-if="project.ownerId === currentUserId"
                @click="startEdit(project)"
                class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
                title="Редактировать"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                v-if="project.ownerId === currentUserId"
                @click="handleDeleteProject(project.id)"
                class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-red-400"
                title="Удалить"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
          <div class="mt-2 flex items-center gap-2">
            <span
              class="rounded-full px-2 py-1 text-xs font-medium"
              :class="{
                'bg-green-500/20 text-green-400': project.status === 'ACTIVE',
                'bg-yellow-500/20 text-yellow-400': project.status === 'INACTIVE',
                'bg-blue-500/20 text-blue-400': project.status === 'COMPLETED'
              }"
            >
              {{ project.status === 'ACTIVE' ? 'Активный' : project.status === 'INACTIVE' ? 'Неактивный' : 'Завершен' }}
            </span>
            <div v-if="project.tags.length > 0" class="flex flex-wrap gap-1">
              <span
                v-for="tag in project.tags"
                :key="tag"
                class="rounded-full bg-white/10 px-2 py-1 text-xs text-white/70"
              >
                {{ tag }}
              </span>
            </div>
          </div>
          <div v-if="project.team" class="mt-2 flex items-center gap-2">
            <span class="rounded-full bg-purple-500/20 px-2 py-1 text-xs text-purple-400">
              Команда: {{ project.team.name }}
            </span>
          </div>
          <p v-if="project.description" class="mt-3 text-sm text-white/70">{{ project.description }}</p>

          <!-- Rating Display -->
          <div class="mt-3 flex items-center gap-2">
            <div class="flex items-center gap-1">
              <svg v-for="i in 5" :key="i" class="h-4 w-4" :class="i <= Math.round(project.averageRating) ? 'text-yellow-400 fill-current' : 'text-white/30'" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <span class="text-sm text-white/70">
              {{ project.averageRating.toFixed(1) }} ({{ project.ratingsCount }} оценок)
            </span>
          </div>

          <div class="mt-4 text-xs text-white/50">
            Владелец: {{ project.owner?.firstName }} {{ project.owner?.lastName }} •
            Создан: {{ new Date(project.createdAt).toLocaleDateString('ru-RU') }}
          </div>
        </article>
      </div>
    </section>

    <!-- Edit Modal/Dialog -->
    <div v-if="editingProject" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-md rounded-3xl border border-white/10 bg-gray-800 p-8">
        <h2 class="text-xl font-semibold text-white">Редактировать проект</h2>
        <form class="mt-6 space-y-4" @submit.prevent="handleUpdateProject">
          <div class="grid gap-4 md:grid-cols-2">
            <div class="space-y-2">
              <label class="text-sm font-medium text-white/80" for="edit-name">Название проекта</label>
              <input
                id="edit-name"
                v-model="editForm.name"
                type="text"
                required
                class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-white/80" for="edit-status">Статус</label>
              <select
                id="edit-status"
                v-model="editForm.status"
                class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              >
                <option value="ACTIVE">Активный</option>
                <option value="INACTIVE">Неактивный</option>
                <option value="COMPLETED">Завершен</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-white/80" for="edit-description">Описание</label>
              <textarea
                id="edit-description"
                v-model="editForm.description"
                rows="3"
                class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-white/80" for="edit-tags">Теги</label>
              <input
                id="edit-tags"
                v-model="editForm.tagsString"
                type="text"
                class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
                placeholder="Теги через запятую"
              />
            </div>
          </div>
          <div class="flex gap-3">
            <button
              type="button"
              @click="cancelEdit"
              class="flex-1 rounded-full border border-white/20 px-4 py-3 text-sm text-white/80 transition hover:border-white/40"
            >
              Отмена
            </button>
            <button
              type="submit"
              :disabled="updateLoading"
              class="flex-1 rounded-full bg-primary-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-white/20"
            >
              <span v-if="updateLoading" class="animate-spin">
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

    <!-- Project Details Modal -->
    <div v-if="viewingProject" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/10 bg-gray-800 p-8">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-semibold text-white">{{ viewingProject.name }}</h2>
          <button
            @click="closeProjectDetails"
            class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Project Info -->
        <div class="mb-8">
          <div class="flex items-center gap-2 mb-4">
            <span
              class="rounded-full px-3 py-1 text-sm font-medium"
              :class="{
                'bg-green-500/20 text-green-400': viewingProject.status === 'ACTIVE',
                'bg-yellow-500/20 text-yellow-400': viewingProject.status === 'INACTIVE',
                'bg-blue-500/20 text-blue-400': viewingProject.status === 'COMPLETED'
              }"
            >
              {{ viewingProject.status === 'ACTIVE' ? 'Активный' : viewingProject.status === 'INACTIVE' ? 'Неактивный' : 'Завершен' }}
            </span>
            <div v-if="viewingProject.tags.length > 0" class="flex flex-wrap gap-1">
              <span
                v-for="tag in viewingProject.tags"
                :key="tag"
                class="rounded-full bg-white/10 px-2 py-1 text-xs text-white/70"
              >
                {{ tag }}
              </span>
            </div>
          </div>
          <p v-if="viewingProject.description" class="text-white/80 mb-4">{{ viewingProject.description }}</p>
          <div class="text-sm text-white/50">
            Владелец: {{ viewingProject.owner?.firstName }} {{ viewingProject.owner?.lastName }} •
            Создан: {{ new Date(viewingProject.createdAt).toLocaleDateString('ru-RU') }}
          </div>
        </div>

        <!-- Ratings Section -->
        <div class="border-t border-white/10 pt-8">
          <h3 class="text-xl font-semibold text-white mb-6">Оценки</h3>

          <!-- Rating Form -->
          <div class="mb-8 rounded-2xl border border-white/10 bg-white/5 p-6">
            <h4 class="text-lg font-medium text-white mb-4">
              {{ myRating ? 'Изменить оценку' : 'Оценить проект' }}
            </h4>

            <!-- Star Rating Input -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-white/80 mb-2">Ваша оценка</label>
              <div class="flex items-center gap-1">
                <button
                  v-for="star in 5"
                  :key="star"
                  @click="ratingForm.rating = star"
                  class="text-2xl transition hover:scale-110"
                  :class="star <= ratingForm.rating ? 'text-yellow-400' : 'text-white/30'"
                >
                  ★
                </button>
                <span class="ml-2 text-sm text-white/70">{{ ratingForm.rating }}/5</span>
              </div>
            </div>

            <!-- Review Input -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-white/80 mb-2">Отзыв (необязательно)</label>
              <textarea
                v-model="ratingForm.review"
                rows="3"
                class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
                placeholder="Поделитесь своими мыслями о проекте..."
              />
            </div>

            <!-- Rating Actions -->
            <div class="flex gap-3">
              <button
                @click="handleCreateOrUpdateRating"
                :disabled="ratingSubmitting"
                class="flex-1 rounded-full bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-white/20"
              >
                <span v-if="ratingSubmitting" class="animate-spin">
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                </span>
                <span v-else>{{ myRating ? 'Обновить' : 'Отправить' }}</span>
              </button>

              <button
                v-if="myRating"
                @click="handleDeleteRating"
                class="rounded-full border border-red-500/20 px-6 py-3 text-sm text-red-400 transition hover:border-red-500/40 hover:bg-red-500/10"
              >
                Удалить
              </button>
            </div>
          </div>

          <!-- Ratings List -->
          <div v-if="ratingsLoading" class="flex justify-center py-8">
            <div class="animate-spin">
              <svg class="h-6 w-6 text-white/50" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            </div>
          </div>
          <div v-else-if="projectRatings.length === 0" class="text-center py-8 text-white/60">
            Пока нет оценок. Будьте первым!
          </div>
          <div v-else class="space-y-4 mb-8">
            <div
              v-for="rating in projectRatings"
              :key="rating.id"
              class="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div class="flex items-start justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white text-sm font-semibold">
                    {{ rating.user.firstName[0] }}{{ rating.user.lastName[0] }}
                  </div>
                  <div>
                    <div class="font-medium text-white">{{ rating.user.firstName }} {{ rating.user.lastName }}</div>
                    <div class="flex items-center gap-2">
                      <div class="flex items-center gap-1">
                        <span v-for="star in 5" :key="star" class="text-sm" :class="star <= rating.rating ? 'text-yellow-400' : 'text-white/30'">
                          ★
                        </span>
                      </div>
                      <span class="text-xs text-white/50">{{ new Date(rating.createdAt).toLocaleString('ru-RU') }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <p v-if="rating.review" class="mt-3 text-white/90">{{ rating.review }}</p>
            </div>
          </div>
        </div>

        <!-- Milestones Section -->
        <MilestoneManager :project-id="viewingProject.id" />

        <!-- Comments Section -->
        <div class="border-t border-white/10 pt-8">
          <h3 class="text-xl font-semibold text-white mb-6">Комментарии</h3>

          <!-- Comments List -->
          <div v-if="commentsLoading" class="flex justify-center py-8">
            <div class="animate-spin">
              <svg class="h-6 w-6 text-white/50" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            </div>
          </div>
          <div v-else-if="projectComments.length === 0" class="text-center py-8 text-white/60">
            Пока нет комментариев. Будьте первым!
          </div>
          <div v-else class="space-y-4 mb-6">
            <div
              v-for="comment in projectComments"
              :key="comment.id"
              class="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div class="flex items-start justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white text-sm font-semibold">
                    {{ comment.author.firstName[0] }}{{ comment.author.lastName[0] }}
                  </div>
                  <div>
                    <div class="font-medium text-white">{{ comment.author.firstName }} {{ comment.author.lastName }}</div>
                    <div class="text-xs text-white/50">{{ new Date(comment.createdAt).toLocaleString('ru-RU') }}</div>
                  </div>
                </div>
                <button
                  v-if="comment.author.id === currentUserId"
                  @click="handleDeleteComment(comment.id)"
                  class="text-white/60 hover:text-red-400 transition"
                  title="Удалить комментарий"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
              <p class="mt-3 text-white/90">{{ comment.content }}</p>
            </div>
          </div>

          <!-- Add Comment Form -->
          <form class="space-y-4" @submit.prevent="handleCreateComment">
            <div>
              <label class="block text-sm font-medium text-white/80 mb-2">Добавить комментарий</label>
              <textarea
                v-model="commentForm.content"
                rows="3"
                required
                class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
                placeholder="Напишите ваш комментарий..."
              />
            </div>
            <div class="flex justify-end">
              <button
                type="submit"
                :disabled="commentSubmitting || !commentForm.content.trim()"
                class="rounded-full bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-white/20"
              >
                <span v-if="commentSubmitting" class="animate-spin">
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                </span>
                <span v-else>Отправить</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </main>
</template>


<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { isAxiosError } from 'axios';
import { storeToRefs } from 'pinia';
import type { ProjectDto, CreateProjectDto, UpdateProjectDto, CommentDto, CreateCommentDto, RatingDto, CreateRatingDto, TeamDto } from '@educollab/api-types';
import { fetchAllProjects, createProject, updateProject, deleteProject } from '@/services/projects';
import { fetchComments, createComment, deleteComment } from '@/services/comments';
import { fetchRatings, fetchMyRating, createRating, updateRating, deleteRating } from '@/services/ratings';
import { fetchMyTeams } from '@/services/teams';
import { useSessionStore } from '@/stores/session';
import MilestoneManager from '@/components/MilestoneManager.vue';

const sessionStore = useSessionStore();
const { profile } = storeToRefs(sessionStore);

const currentUserId = computed(() => profile.value?.id);

const projects = ref<ProjectDto[]>([]);
const teams = ref<TeamDto[]>([]);
const loading = ref(false);
const createLoading = ref(false);
const updateLoading = ref(false);

const createForm = reactive<CreateProjectDto & { tagsString: string }>({
  name: '',
  description: '',
  status: 'ACTIVE',
  tags: [],
  tagsString: '',
  teamId: undefined
});

const editingProject = ref<ProjectDto | null>(null);
const editForm = reactive<UpdateProjectDto & { tagsString: string }>({
  name: '',
  description: '',
  status: 'ACTIVE',
  tags: [],
  tagsString: ''
});

const viewingProject = ref<ProjectDto | null>(null);
const projectComments = ref<CommentDto[]>([]);
const commentsLoading = ref(false);
const commentForm = reactive<CreateCommentDto>({
  content: ''
});
const commentSubmitting = ref(false);

const projectRatings = ref<RatingDto[]>([]);
const ratingsLoading = ref(false);
const myRating = ref<RatingDto | null>(null);
const ratingForm = reactive<CreateRatingDto>({
  rating: 5,
  review: ''
});
const ratingSubmitting = ref(false);

async function loadProjects() {
  loading.value = true;
  try {
    projects.value = await fetchAllProjects();
  } catch (error) {
    console.error('Failed to load projects:', error);
  } finally {
    loading.value = false;
  }
}

async function loadTeams() {
  try {
    teams.value = await fetchMyTeams();
  } catch (error) {
    console.error('Failed to load teams:', error);
  }
}

async function handleCreateProject() {
  createLoading.value = true;
  try {
    const payload: CreateProjectDto = {
      name: createForm.name,
      description: createForm.description,
      status: createForm.status,
      tags: createForm.tagsString ? createForm.tagsString.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
      teamId: createForm.teamId || undefined
    };
    await createProject(payload);
    createForm.name = '';
    createForm.description = '';
    createForm.status = 'ACTIVE';
    createForm.tagsString = '';
    createForm.teamId = undefined;
    await loadProjects();
  } catch (error) {
    console.error('Failed to create project:', error);
  } finally {
    createLoading.value = false;
  }
}

function startEdit(project: ProjectDto) {
  editingProject.value = project;
  editForm.name = project.name;
  editForm.description = project.description || '';
  editForm.status = project.status;
  editForm.tagsString = project.tags.join(', ');
}

function cancelEdit() {
  editingProject.value = null;
  editForm.name = '';
  editForm.description = '';
  editForm.status = 'ACTIVE';
  editForm.tagsString = '';
}

async function handleUpdateProject() {
  if (!editingProject.value) return;

  updateLoading.value = true;
  try {
    const payload: UpdateProjectDto = {
      name: editForm.name,
      description: editForm.description,
      status: editForm.status,
      tags: editForm.tagsString ? editForm.tagsString.split(',').map(tag => tag.trim()).filter(tag => tag) : []
    };
    await updateProject(editingProject.value.id, payload);
    cancelEdit();
    await loadProjects();
  } catch (error) {
    console.error('Failed to update project:', error);
  } finally {
    updateLoading.value = false;
  }
}

async function handleDeleteProject(id: string) {
  if (!confirm('Вы уверены, что хотите удалить этот проект?')) return;

  try {
    await deleteProject(id);
    await loadProjects();
  } catch (error) {
    console.error('Failed to delete project:', error);
  }
}

async function openProjectDetails(project: ProjectDto) {
  viewingProject.value = project;
  await Promise.all([
    loadProjectComments(project.id),
    loadProjectRatings(project.id)
  ]);
}

function closeProjectDetails() {
  viewingProject.value = null;
  projectComments.value = [];
  commentForm.content = '';
  projectRatings.value = [];
  myRating.value = null;
  ratingForm.rating = 5;
  ratingForm.review = '';
}

async function loadProjectComments(projectId: string) {
  commentsLoading.value = true;
  try {
    projectComments.value = await fetchComments(projectId);
  } catch (error) {
    console.error('Failed to load comments:', error);
  } finally {
    commentsLoading.value = false;
  }
}

async function loadProjectRatings(projectId: string) {
  ratingsLoading.value = true;
  try {
    const [ratings, userRating] = await Promise.all([
      fetchRatings(projectId),
      fetchMyRating(projectId)
    ]);
    projectRatings.value = ratings;
    myRating.value = userRating;

    // Pre-fill form if user has already rated
    if (userRating) {
      ratingForm.rating = userRating.rating;
      ratingForm.review = userRating.review || '';
    } else {
      ratingForm.rating = 5;
      ratingForm.review = '';
    }
  } catch (error) {
    console.error('Failed to load ratings:', error);
  } finally {
    ratingsLoading.value = false;
  }
}

async function handleCreateComment() {
  if (!viewingProject.value || !commentForm.content.trim()) return;

  commentSubmitting.value = true;
  try {
    await createComment(viewingProject.value.id, commentForm);
    commentForm.content = '';
    await loadProjectComments(viewingProject.value.id);
  } catch (error) {
    console.error('Failed to create comment:', error);
  } finally {
    commentSubmitting.value = false;
  }
}

async function handleDeleteComment(commentId: string) {
  if (!viewingProject.value) return;

  if (!confirm('Вы уверены, что хотите удалить этот комментарий?')) return;

  try {
    await deleteComment(viewingProject.value.id, commentId);
    await loadProjectComments(viewingProject.value.id);
  } catch (error) {
    console.error('Failed to delete comment:', error);
  }
}

async function handleCreateOrUpdateRating() {
  if (!viewingProject.value) return;

  ratingSubmitting.value = true;
  try {
    const payload: CreateRatingDto = {
      rating: ratingForm.rating,
      review: ratingForm.review?.trim() || undefined
    };

    if (myRating.value) {
      // Update existing rating
      await updateRating(viewingProject.value.id, myRating.value.id, payload);
    } else {
      // Create new rating
      await createRating(viewingProject.value.id, payload);
    }

    // Reload ratings and refresh project list to update averages
    await Promise.all([
      loadProjectRatings(viewingProject.value.id),
      loadProjects()
    ]);
  } catch (error) {
    console.error('Failed to submit rating:', error);
  } finally {
    ratingSubmitting.value = false;
  }
}

async function handleDeleteRating() {
  if (!viewingProject.value || !myRating.value) return;

  if (!confirm('Вы уверены, что хотите удалить свою оценку?')) return;

  try {
    await deleteRating(viewingProject.value.id, myRating.value.id);
    myRating.value = null;
    ratingForm.rating = 5;
    ratingForm.review = '';

    // Reload ratings and refresh project list
    await Promise.all([
      loadProjectRatings(viewingProject.value.id),
      loadProjects()
    ]);
  } catch (error) {
    console.error('Failed to delete rating:', error);
  }
}

onMounted(() => {
  loadProjects();
  loadTeams();
});
</script>
