import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './routes';
import './assets/main.css';
import { useSessionStore } from '@/stores/session';

const app = createApp(App);

const pinia = createPinia();
app.use(pinia);

const sessionStore = useSessionStore();

sessionStore.ensureInitialized().finally(() => {
  app.use(router);
  app.mount('#app');
});
