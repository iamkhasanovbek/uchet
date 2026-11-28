import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30000,
  use: { baseURL: 'http://localhost:3100', trace: 'off' },
  webServer: { command: 'npm run build && npx next start -p 3100', url: 'http://localhost:3100', reuseExistingServer: true, timeout: 180000 },
  projects: [{ name: 'chromium', use: { browserName: 'chromium', launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] } } }],
});
