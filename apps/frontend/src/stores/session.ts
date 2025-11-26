import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type {
  AuthTokensDto,
  LoginPayload,
  RegisterPayload,
  UserProfileDto
} from '@educollab/api-types';
import * as authService from '@/services/auth';
import * as usersService from '@/services/users';

const STORAGE_KEY = 'educollab.session';

type SessionStatus = 'idle' | 'loading' | 'authenticated' | 'error';

interface PersistedTokens {
  accessToken: string;
  refreshToken: string;
}

interface SessionState {
  accessToken: string | null;
  refreshToken: string | null;
  profile: UserProfileDto | null;
  status: SessionStatus;
  initialized: boolean;
}

let initializationPromise: Promise<void> | null = null;

export const useSessionStore = defineStore('session', () => {
  const state = ref<SessionState>({
    accessToken: null,
    refreshToken: null,
    profile: null,
    status: 'idle',
    initialized: false
  });

  const isAuthenticated = computed(
    () => Boolean(state.value.accessToken && state.value.profile)
  );

  const displayName = computed(() => {
    if (!state.value.profile) return null;
    return `${state.value.profile.firstName} ${state.value.profile.lastName}`;
  });

  function persistTokens(tokens: PersistedTokens | null) {
    if (typeof window === 'undefined') return;
    if (tokens) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  function setTokens(tokens: AuthTokensDto) {
    state.value.accessToken = tokens.accessToken;
    state.value.refreshToken = tokens.refreshToken;
    persistTokens({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    });
  }

  function setProfile(profile: UserProfileDto | null) {
    state.value.profile = profile;
    if (profile && state.value.status !== 'authenticated') {
      state.value.status = 'authenticated';
    }
  }

  function clearSession() {
    state.value.accessToken = null;
    state.value.refreshToken = null;
    state.value.profile = null;
    state.value.status = 'idle';
    persistTokens(null);
  }

  async function loadPersistedTokens() {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as PersistedTokens;
      state.value.accessToken = parsed.accessToken;
      state.value.refreshToken = parsed.refreshToken;
    } catch (error) {
      console.warn('Failed to parse persisted session', error);
      persistTokens(null);
    }
  }

  async function initialize() {
    if (state.value.initialized) return;
    await loadPersistedTokens();

    if (state.value.accessToken && state.value.refreshToken) {
      try {
        state.value.status = 'loading';
        const profile = await usersService.fetchMe();
        setProfile(profile);
      } catch (error) {
        console.warn('Session initialization failed', error);
        clearSession();
      } finally {
        if (state.value.status !== 'authenticated') {
          state.value.status = 'idle';
        }
      }
    }

    state.value.initialized = true;
  }

  async function ensureInitialized() {
    if (state.value.initialized) return;
    if (!initializationPromise) {
      initializationPromise = initialize().finally(() => {
        initializationPromise = null;
      });
    }
    await initializationPromise;
  }

  async function login(payload: LoginPayload) {
    state.value.status = 'loading';
    try {
      const tokens = await authService.login(payload);
      setTokens(tokens);
      const profile = await usersService.fetchMe();
      setProfile(profile);
    } catch (error) {
      state.value.status = 'error';
      clearSession();
      throw error;
    }
  }

  async function register(payload: RegisterPayload) {
    state.value.status = 'loading';
    try {
      const tokens = await authService.register(payload);
      setTokens(tokens);
      const profile = await usersService.fetchMe();
      setProfile(profile);
    } catch (error) {
      state.value.status = 'error';
      clearSession();
      throw error;
    }
  }

  async function fetchProfile() {
    if (!state.value.accessToken) return null;
    const profile = await usersService.fetchMe();
    setProfile(profile);
    return profile;
  }

  async function refreshTokens(): Promise<boolean> {
    if (!state.value.refreshToken) return false;
    try {
      const tokens = await authService.refresh({
        refreshToken: state.value.refreshToken
      });
      setTokens(tokens);
      return true;
    } catch (error) {
      console.warn('Refresh token invalid, clearing session', error);
      clearSession();
      return false;
    }
  }

  async function logout() {
    try {
      if (state.value.accessToken) {
        await authService.logout();
      }
    } catch (error) {
      console.warn('Logout request failed, clearing session anyway', error);
    } finally {
      clearSession();
    }
  }

  return {
    state,
    accessToken: computed(() => state.value.accessToken),
    refreshToken: computed(() => state.value.refreshToken),
    profile: computed(() => state.value.profile),
    status: computed(() => state.value.status),
    initialized: computed(() => state.value.initialized),
    isAuthenticated,
    displayName,
    ensureInitialized,
    initialize,
    login,
    register,
    logout,
    fetchProfile,
    refreshTokens,
    clearSession,
    setTokens,
    setProfile
  };
});
