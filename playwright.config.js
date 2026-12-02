import { defineConfig } from '@playwright/test';
import { browserOptions } from './scripts/browser.mjs';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:5174',
    viewport: { width: 1280, height: 800 },
    launchOptions: browserOptions(),
    screenshot: 'only-on-failure',
  },
  webServer: {
    // Vite 8 locks a project to one dev server; tests need their own port while
    // the presenter may keep the normal server open. Remove if that lock changes.
    command: 'pnpm dev --port 5174 --bypass-lock',
    url: 'http://127.0.0.1:5174',
    reuseExistingServer: false,
  },
});
