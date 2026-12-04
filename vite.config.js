import { defineConfig } from 'vite';
import { presentationRoutes } from './scripts/presentation-routes.mjs';

export default defineConfig({
  base: './',
  plugins: [presentationRoutes()],
  build: { rollupOptions: { input: { main: 'index.html', presenter: 'presenter.html' } } },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
});
