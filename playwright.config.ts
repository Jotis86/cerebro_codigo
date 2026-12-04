import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  timeout: 120_000,
  fullyParallel: true,
  use: { baseURL: 'http://127.0.0.1:4399', channel: 'chrome', contextOptions: { reducedMotion: 'reduce' } },
  webServer: { command: 'python3 -m http.server 4399 --bind 127.0.0.1 -d dist', url: 'http://127.0.0.1:4399', reuseExistingServer: false, stderr: 'ignore' },
});
