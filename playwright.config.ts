import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env (see .env.example)
dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

import { env } from './src/core/env';
import { AUTH_FILE } from './src/features/auth/storageState';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  // Default: half the CPU cores, locally and in CI. Tests are isolated, so this is safe.
  workers: undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  // In CI each shard writes a blob report; the workflow merges them into one HTML report.
  reporter: isCI
    ? [['blob'], ['github']]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: env.BASE_URL,
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Record every test. Videos are saved under test-results/ and attached to the HTML report.
    video: { mode: 'on', size: { width: 1280, height: 720 } },
    actionTimeout: 10_000,
  },

  projects: [
    // Logs in once and saves the session to AUTH_FILE.
    { name: 'setup', testMatch: /.*\.setup\.ts/ },

    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: AUTH_FILE },
      dependencies: ['setup'],
    },
    // To run cross-browser, uncomment these and add the browser to the
    // `playwright install` step in .github/workflows/playwright.yml.
    // { name: 'firefox', use: { ...devices['Desktop Firefox'], storageState: AUTH_FILE }, dependencies: ['setup'] },
    // { name: 'webkit', use: { ...devices['Desktop Safari'], storageState: AUTH_FILE }, dependencies: ['setup'] },
  ],
});
