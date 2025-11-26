import axios, { type AxiosError, type AxiosInstance } from 'axios';
import { storeToRefs } from 'pinia';
import { useSessionStore } from '@/stores/session';

const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

const http: AxiosInstance = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json'
  }
});

let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

http.interceptors.request.use((config) => {
  const sessionStore = useSessionStore();
  const { accessToken } = storeToRefs(sessionStore);
  const token = accessToken.value;
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const { response, config } = error;
    const sessionStore = useSessionStore();
    const { refreshToken, accessToken } = storeToRefs(sessionStore);

    if (response?.status === 401 && config && !config.headers?.['x-retried']) {
      if (!refreshToken.value) {
        await sessionStore.logout();
        return Promise.reject(error);
      }

      if (!isRefreshing) {
        isRefreshing = true;
        refreshPromise = sessionStore.refreshTokens().finally(() => {
          isRefreshing = false;
        });
      }

      const refreshed = await refreshPromise;

      if (refreshed) {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${accessToken.value}`,
          'x-retried': 'true'
        };
        return http(config);
      }

      await sessionStore.logout();
    }

    return Promise.reject(error);
  }
);

export default http;

