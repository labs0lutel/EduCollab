<template>
  <main class="mx-auto max-w-6xl px-6 py-16 text-white">
    <header class="space-y-4">
      <h1 class="text-4xl font-semibold">Команды</h1>
      <p class="text-white/70">
        Управляйте своими командами: создавайте новые, приглашайте участников и отслеживайте статус приглашений.
      </p>
    </header>

    <!-- Create Team Form -->
    <section class="mt-8 rounded-3xl border border-white/10 bg-white/5 p-8">
      <h2 class="text-xl font-semibold">Создать новую команду</h2>
      <form class="mt-6 space-y-4" @submit.prevent="handleCreateTeam">
        <div class="grid gap-4 md:grid-cols-2">
          <div class="space-y-2">
            <label class="text-sm font-medium text-white/80" for="name">Название команды</label>
            <input
              id="name"
              v-model="createForm.name"
              type="text"
              required
              class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="Введите название команды"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-white/80" for="description">Описание</label>
            <textarea
              id="description"
              v-model="createForm.description"
              rows="3"
              class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="Опишите команду (необязательно)"
            />
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-white/80">Видимость команды</label>
            <div class="flex gap-4">
              <label class="flex items-center gap-2">
                <input
                  v-model="createForm.visibility"
                  type="radio"
                  value="PUBLIC"
                  class="text-primary-500 focus:ring-primary-500"
                />
                <span class="text-sm text-white">Публичная</span>
              </label>
              <label class="flex items-center gap-2">
                <input
                  v-model="createForm.visibility"
                  type="radio"
                  value="PRIVATE"
                  class="text-primary-500 focus:ring-primary-500"
                />
                <span class="text-sm text-white">Приватная</span>
              </label>
            </div>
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
            <span v-else>Создать команду</span>
          </button>
        </div>
      </form>
    </section>

    <!-- Pending Team Invitations -->
    <section class="mt-8 rounded-3xl border border-white/10 bg-white/5 p-8">
      <h2 class="text-xl font-semibold mb-6">Приглашения в команды</h2>
      <div v-if="invitationsLoading" class="flex justify-center py-8">
        <div class="animate-spin">
          <svg class="h-8 w-8 text-white/50" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </div>
      </div>
      <div v-else-if="invitations.length === 0" class="rounded-2xl border border-dashed border-white/20 bg-white/5 p-8 text-center text-white/60">
        <p>У вас нет ожидающих приглашений в команды.</p>
      </div>
      <div v-else class="space-y-4">
        <div
          v-for="invitation in invitations"
          :key="invitation.id"
          class="rounded-2xl border border-white/10 bg-white/5 p-6"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="h-12 w-12 rounded-full bg-primary-500 flex items-center justify-center text-white font-semibold">
                {{ invitation.team?.name?.[0]?.toUpperCase() || '?' }}
              </div>
              <div>
                <h3 class="text-lg font-semibold text-white">{{ invitation.team?.name }}</h3>
                <p class="text-sm text-white/70">
                  Приглашение от {{ invitation.team?.owner?.firstName }} {{ invitation.team?.owner?.lastName }}
                </p>
                <p class="text-xs text-white/50">
                  Роль: {{ getRoleLabel(invitation.role) }} •
                  Приглашён: {{ new Date(invitation.invitedAt || invitation.createdAt).toLocaleDateString('ru-RU') }}
                </p>
              </div>
            </div>
            <div class="flex gap-2">
              <button
                @click="handleAcceptInvitation(invitation.id)"
                :disabled="actionLoading[invitation.id]"
                class="rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:bg-green-500 disabled:cursor-not-allowed disabled:bg-white/20"
              >
                <span v-if="actionLoading[invitation.id]" class="animate-spin">
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                </span>
                <span v-else>Принять</span>
              </button>
              <button
                @click="handleRejectInvitation(invitation.id)"
                :disabled="actionLoading[invitation.id]"
                class="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:bg-red-500 disabled:cursor-not-allowed disabled:bg-white/20"
              >
                <span v-if="actionLoading[invitation.id]" class="animate-spin">
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                </span>
                <span v-else>Отклонить</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Teams List -->
    <section class="mt-12">
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin">
          <svg class="h-8 w-8 text-white/50" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </div>
      </div>
      <div v-else-if="teams.length === 0" class="rounded-3xl border border-dashed border-white/20 bg-white/5 p-12 text-center text-white/60">
        <p>У вас пока нет команд. Создайте свою первую команду выше.</p>
      </div>
      <div v-else class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="team in teams"
          :key="team.id"
          class="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-white/30 hover:bg-white/10"
        >
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-semibold text-white">{{ team.name }}</h3>
            <div class="flex gap-2">
              <button
                @click="openTeamDetails(team)"
                class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
                title="Управление командой"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                </svg>
              </button>
              <button
                @click="handleDeleteTeam(team.id)"
                class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-red-400"
                title="Удалить"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
          <p v-if="team.description" class="mt-3 text-sm text-white/70">{{ team.description }}</p>
          <div class="mt-4 text-xs text-white/50">
            Создан: {{ new Date(team.createdAt).toLocaleDateString('ru-RU') }}
          </div>
        </article>
      </div>
    </section>

    <!-- Team Details Modal -->
    <div v-if="selectedTeam" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/10 bg-gray-800 p-8">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-semibold text-white">{{ selectedTeam.name }}</h2>
          <button
            @click="closeTeamDetails"
            class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Team Settings -->
        <section class="mb-8 rounded-2xl border border-white/10 bg-gray-800 p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Настройки команды</h3>
          <form class="space-y-4" @submit.prevent="handleUpdateTeamSettings">
            <div class="grid gap-4 md:grid-cols-2">
              <div class="space-y-2">
                <label class="text-sm font-medium text-white/80" for="team-name">Название команды</label>
                <input
                  id="team-name"
                  v-model="settingsForm.name"
                  type="text"
                  required
                  class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="Название команды"
                />
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium text-white/80" for="team-description">Описание</label>
                <textarea
                  id="team-description"
                  v-model="settingsForm.description"
                  rows="3"
                  class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="Описание команды"
                />
              </div>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-white/80">Видимость команды</label>
              <div class="flex gap-4">
                <label class="flex items-center gap-2">
                  <input
                    v-model="settingsForm.visibility"
                    type="radio"
                    value="PUBLIC"
                    class="text-primary-500 focus:ring-primary-500"
                  />
                  <span class="text-sm text-white">Публичная</span>
                </label>
                <label class="flex items-center gap-2">
                  <input
                    v-model="settingsForm.visibility"
                    type="radio"
                    value="PRIVATE"
                    class="text-primary-500 focus:ring-primary-500"
                  />
                  <span class="text-sm text-white">Приватная</span>
                </label>
              </div>
            </div>
            <div class="flex justify-end">
              <button
                type="submit"
                :disabled="settingsLoading"
                class="rounded-full bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-white/20"
              >
                <span v-if="settingsLoading" class="animate-spin">
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                </span>
                <span v-else>Сохранить настройки</span>
              </button>
            </div>
          </form>
        </section>

        <!-- Invite Member Form -->
        <section class="mb-8 rounded-2xl border border-white/10 bg-gray-800 p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Пригласить участника</h3>
          <form class="space-y-4" @submit.prevent="handleInviteMember">
            <div class="grid gap-4 md:grid-cols-2">
              <div class="space-y-2">
                <label class="text-sm font-medium text-white/80" for="invite-email">Email</label>
                <input
                  id="invite-email"
                  v-model="inviteForm.email"
                  type="email"
                  required
                  class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
                  placeholder="email@example.com"
                />
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium text-white/80" for="invite-role">Роль</label>
                <select
                  id="invite-role"
                  v-model="inviteForm.role"
                  class="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
                >
                  <option value="MEMBER">Участник</option>
                  <option value="ADMIN">Администратор</option>
                </select>
              </div>
            </div>
            <div class="flex justify-end">
              <button
                type="submit"
                :disabled="inviteLoading"
                class="rounded-full bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-white/20"
              >
                <span v-if="inviteLoading" class="animate-spin">
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                </span>
                <span v-else>Отправить приглашение</span>
              </button>
            </div>
          </form>
        </section>

        <!-- Team Members -->
        <section class="mb-8">
          <h3 class="text-lg font-semibold text-white mb-4">Участники команды</h3>
          <div v-if="membersLoading" class="flex justify-center py-8">
            <div class="animate-spin">
              <svg class="h-6 w-6 text-white/50" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            </div>
          </div>
          <div v-else-if="teamMembers.length === 0" class="rounded-2xl border border-dashed border-white/20 bg-gray-800 p-8 text-center text-white/60">
            <p>В команде пока нет участников.</p>
          </div>
          <div v-else class="space-y-3">
            <div
              v-for="member in teamMembers"
              :key="member.id"
              class="flex items-center justify-between rounded-2xl border border-white/10 bg-gray-800 p-4"
            >
              <div class="flex items-center gap-3">
                <div class="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-semibold">
                  {{ member.user?.firstName?.[0] || member.email?.[0]?.toUpperCase() || '?' }}
                </div>
                <div>
                  <p class="font-medium text-white">
                    {{ member.user ? `${member.user.firstName} ${member.user.lastName}` : member.email }}
                  </p>
                  <p class="text-sm text-white/70">
                    {{ getRoleLabel(member.role) }}
                    <span v-if="member.status === 'INVITED'" class="text-yellow-400">(Ожидает подтверждения)</span>
                    <span v-else-if="member.status === 'ACTIVE'" class="text-green-400">(Активен)</span>
                  </p>
                </div>
              </div>
              <div v-if="canManageMember(member)" class="flex gap-2">
                <select
                  v-if="canChangeRole(member)"
                  :value="member.role"
                  @change="handleChangeRole(member.id, $event)"
                  class="rounded-lg border border-white/10 bg-white/10 px-2 py-1 text-xs text-white transition focus:border-white/40 focus:outline-none"
                >
                  <option value="MEMBER">Участник</option>
                  <option value="ADMIN">Администратор</option>
                  <option v-if="isOwner(member)" value="OWNER">Владелец</option>
                </select>
                <button
                  @click="handleRemoveMember(member.id)"
                  class="rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-red-400"
                  title="Удалить из команды"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Team Activity Feed -->
        <section class="mb-8 rounded-2xl border border-white/10 bg-gray-800 p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Активность команды</h3>

          <!-- Activities List -->
          <div class="max-h-96 overflow-y-auto space-y-3">
            <div v-if="activitiesLoading" class="flex justify-center py-8">
              <div class="animate-spin">
                <svg class="h-6 w-6 text-white/50" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              </div>
            </div>
            <div v-else-if="teamActivities.length === 0" class="text-center text-white/60 py-8">
              <p>Активность пока отсутствует.</p>
            </div>
            <div v-else class="space-y-3">
              <div
                v-for="activity in teamActivities"
                :key="activity.id"
                class="flex gap-3 p-3 rounded-lg bg-gray-700/50"
              >
                <div class="h-8 w-8 rounded-full bg-primary-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                  {{ activity.user?.firstName?.[0] || '?' }}
                </div>
                <div class="flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="font-medium text-white text-sm">
                      {{ activity.user ? `${activity.user.firstName} ${activity.user.lastName}` : 'Неизвестный' }}
                    </span>
                    <span class="text-xs text-white/50">
                      {{ new Date(activity.createdAt).toLocaleString('ru-RU') }}
                    </span>
                  </div>
                  <p class="text-white/90 text-sm">{{ activity.description }}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Team Chat -->
        <section class="rounded-2xl border border-white/10 bg-gray-800 p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Чат команды</h3>

          <!-- Messages List -->
          <div class="mb-4 max-h-96 overflow-y-auto space-y-3">
            <div v-if="messagesLoading" class="flex justify-center py-8">
              <div class="animate-spin">
                <svg class="h-6 w-6 text-white/50" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              </div>
            </div>
            <div v-else-if="teamMessages.length === 0" class="text-center text-white/60 py-8">
              <p>Сообщений пока нет. Начните общение!</p>
            </div>
            <div v-else class="space-y-3">
              <div
                v-for="message in teamMessages"
                :key="message.id"
                class="flex gap-3"
              >
                <div class="h-8 w-8 rounded-full bg-primary-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                  {{ message.author?.firstName?.[0] || '?' }}
                </div>
                <div class="flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="font-medium text-white text-sm">
                      {{ message.author ? `${message.author.firstName} ${message.author.lastName}` : 'Неизвестный' }}
                    </span>
                    <span class="text-xs text-white/50">
                      {{ new Date(message.createdAt).toLocaleString('ru-RU') }}
                    </span>
                  </div>
                  <p class="text-white/90 text-sm">{{ message.content }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Send Message Form -->
          <form class="flex gap-3" @submit.prevent="handleSendMessage">
            <input
              v-model="messageForm.content"
              type="text"
              required
              maxlength="1000"
              class="flex-1 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="Введите сообщение..."
            />
            <button
              type="submit"
              :disabled="messageSending || !messageForm.content.trim()"
              class="rounded-full bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/40 transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-white/20"
            >
              <span v-if="messageSending" class="animate-spin">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              </span>
              <span v-else>Отправить</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  </main>
</template>


<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { isAxiosError } from 'axios';
import type { TeamDto, CreateTeamDto, InviteMemberDto, TeamMemberDto, MessageDto, CreateMessageDto, UpdateTeamDto, ActivityDto } from '@educollab/api-types';
import type { TeamRole, TeamVisibility } from '@educollab/api-types';
import {
  fetchMyTeams,
  createTeam,
  updateTeam,
  deleteTeam,
  inviteMember,
  acceptInvitation,
  rejectInvitation,
  fetchPendingInvitations,
  fetchTeamMembers,
  updateMemberRole,
  removeMember
} from '@/services/teams';
import {
  fetchTeamMessages,
  createMessage
} from '@/services/messages';
import { fetchTeamActivities } from '@/services/activities';

const teams = ref<TeamDto[]>([]);
const loading = ref(false);
const createLoading = ref(false);
const inviteLoading = ref(false);
const membersLoading = ref(false);
const messagesLoading = ref(false);
const messageSending = ref(false);
const settingsLoading = ref(false);
const activitiesLoading = ref(false);
const invitationsLoading = ref(false);
const actionLoading = ref<Record<string, boolean>>({});

const createForm = reactive<CreateTeamDto>({
  name: '',
  description: '',
  visibility: 'PRIVATE'
});

const inviteForm = reactive<InviteMemberDto>({
  email: '',
  role: 'MEMBER' as TeamRole
});

const messageForm = reactive<CreateMessageDto>({
  content: ''
});

const settingsForm = reactive<UpdateTeamDto>({
  name: '',
  description: '',
  visibility: 'PRIVATE'
});

const selectedTeam = ref<TeamDto | null>(null);
const teamMembers = ref<TeamMemberDto[]>([]);
const teamMessages = ref<MessageDto[]>([]);
const teamActivities = ref<ActivityDto[]>([]);
const invitations = ref<TeamMemberDto[]>([]);

function getRoleLabel(role: TeamRole): string {
  switch (role) {
    case 'OWNER': return 'Владелец';
    case 'ADMIN': return 'Администратор';
    case 'MEMBER': return 'Участник';
    default: return role;
  }
}

async function loadTeams() {
  loading.value = true;
  try {
    teams.value = await fetchMyTeams();
  } catch (error) {
    console.error('Failed to load teams:', error);
  } finally {
    loading.value = false;
  }
}

async function handleCreateTeam() {
  createLoading.value = true;
  try {
    await createTeam(createForm);
    createForm.name = '';
    createForm.description = '';
    createForm.visibility = 'PRIVATE';
    await loadTeams();
  } catch (error) {
    console.error('Failed to create team:', error);
  } finally {
    createLoading.value = false;
  }
}

async function handleDeleteTeam(id: string) {
  if (!confirm('Вы уверены, что хотите удалить эту команду?')) return;

  try {
    await deleteTeam(id);
    await loadTeams();
  } catch (error) {
    console.error('Failed to delete team:', error);
  }
}


async function openTeamDetails(team: TeamDto) {
  selectedTeam.value = team;
  // Initialize settings form with current team data
  settingsForm.name = team.name;
  settingsForm.description = team.description || '';
  settingsForm.visibility = team.visibility;
  await loadTeamMembers(team.id);
  await loadTeamMessages(team.id);
  await loadTeamActivities(team.id);
}

function closeTeamDetails() {
  selectedTeam.value = null;
  teamMembers.value = [];
  teamMessages.value = [];
  teamActivities.value = [];
}

async function loadTeamMembers(teamId: string) {
  membersLoading.value = true;
  try {
    teamMembers.value = await fetchTeamMembers(teamId);
  } catch (error) {
    console.error('Failed to load team members:', error);
  } finally {
    membersLoading.value = false;
  }
}

async function loadTeamMessages(teamId: string) {
  messagesLoading.value = true;
  try {
    teamMessages.value = await fetchTeamMessages(teamId);
  } catch (error) {
    console.error('Failed to load team messages:', error);
  } finally {
    messagesLoading.value = false;
  }
}

async function loadTeamActivities(teamId: string) {
  activitiesLoading.value = true;
  try {
    teamActivities.value = await fetchTeamActivities(teamId);
  } catch (error) {
    console.error('Failed to load team activities:', error);
  } finally {
    activitiesLoading.value = false;
  }
}

async function handleSendMessage() {
  if (!selectedTeam.value || !messageForm.content.trim()) return;

  messageSending.value = true;
  try {
    await createMessage(selectedTeam.value.id, messageForm);
    messageForm.content = '';
    await loadTeamMessages(selectedTeam.value.id);
    await loadTeamActivities(selectedTeam.value.id);
  } catch (error) {
    console.error('Failed to send message:', error);
  } finally {
    messageSending.value = false;
  }
}

async function handleInviteMember() {
  if (!selectedTeam.value) return;

  inviteLoading.value = true;
  try {
    await inviteMember(selectedTeam.value.id, inviteForm);
    inviteForm.email = '';
    inviteForm.role = 'MEMBER';
    await loadTeamMembers(selectedTeam.value.id);
    await loadTeamActivities(selectedTeam.value.id);
    await loadTeams(); // Refresh to update invitation counts
  } catch (error) {
    console.error('Failed to invite member:', error);
  } finally {
    inviteLoading.value = false;
  }
}

function canManageMember(member: TeamMemberDto): boolean {
  if (!selectedTeam.value) return false;
  // For now, allow management if user is owner or admin
  // In a real app, you'd check the current user's role in the team
  return true; // Simplified for demo
}

function canChangeRole(member: TeamMemberDto): boolean {
  if (!selectedTeam.value) return false;
  // Only allow role changes for non-owner members, and only if current user has permission
  return member.role !== 'OWNER' && canManageMember(member);
}

function isOwner(member: TeamMemberDto): boolean {
  return member.role === 'OWNER';
}

async function handleChangeRole(memberId: string, event: Event) {
  const target = event.target as HTMLSelectElement;
  const newRole = target.value as TeamRole;

  if (!selectedTeam.value) return;

  try {
    await updateMemberRole(selectedTeam.value.id, memberId, newRole);
    await loadTeamMembers(selectedTeam.value.id);
  } catch (error) {
    console.error('Failed to change member role:', error);
  }
}

async function handleRemoveMember(memberId: string) {
  if (!selectedTeam.value) return;

  if (!confirm('Вы уверены, что хотите удалить этого участника из команды?')) return;

  try {
    await removeMember(selectedTeam.value.id, memberId);
    await loadTeamMembers(selectedTeam.value.id);
    await loadTeams();
  } catch (error) {
    console.error('Failed to remove member:', error);
  }
}

async function handleUpdateTeamSettings() {
  if (!selectedTeam.value) return;

  settingsLoading.value = true;
  try {
    const updatedTeam = await updateTeam(selectedTeam.value.id, settingsForm);
    selectedTeam.value = updatedTeam;
    await loadTeams(); // Refresh the teams list to show updated data
  } catch (error) {
    console.error('Failed to update team settings:', error);
  } finally {
    settingsLoading.value = false;
  }
}

async function loadInvitations() {
  invitationsLoading.value = true;
  try {
    invitations.value = await fetchPendingInvitations();
  } catch (error) {
    console.error('Failed to load invitations:', error);
  } finally {
    invitationsLoading.value = false;
  }
}

async function handleAcceptInvitation(invitationId: string) {
  actionLoading.value[invitationId] = true;
  try {
    await acceptInvitation(invitationId);
    await loadInvitations(); // Refresh the list
    await loadTeams(); // Refresh teams to show new membership
  } catch (error) {
    console.error('Failed to accept invitation:', error);
  } finally {
    actionLoading.value[invitationId] = false;
  }
}

async function handleRejectInvitation(invitationId: string) {
  if (!confirm('Вы уверены, что хотите отклонить это приглашение?')) return;

  actionLoading.value[invitationId] = true;
  try {
    await rejectInvitation(invitationId);
    await loadInvitations(); // Refresh the list
  } catch (error) {
    console.error('Failed to reject invitation:', error);
  } finally {
    actionLoading.value[invitationId] = false;
  }
}

onMounted(() => {
  loadTeams();
  loadInvitations();
});
</script>
