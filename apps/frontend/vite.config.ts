import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import path from 'node:path';

export default defineConfig({
  plugins: [vue(), vueJsx()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@educollab/ui': path.resolve(__dirname, '../../packages/ui/src'),
      '@educollab/config': path.resolve(__dirname, '../../packages/config/src'),
      '@educollab/api-types': path.resolve(__dirname, '../../packages/api-types/src')
    }
  },
  css: {
    postcss: path.resolve(__dirname, 'postcss.config.cjs')
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
      '/ws': {
        target: 'ws://localhost:3000',
        ws: true
      }
    }
  }
});

