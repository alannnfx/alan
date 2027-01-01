import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// two static pages: the portfolio (/) and the gpu engineering roadmap (/gpu/)
export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: { main: 'index.html', gpu: 'gpu/index.html' } } },
});
