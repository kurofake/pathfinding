import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Khi dev, /api được proxy sang backend để khỏi phải cấu hình URL tuyệt đối
const apiTarget = process.env.VITE_PROXY_TARGET ?? 'http://localhost:8080';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': apiTarget,
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: false,
  },
});
