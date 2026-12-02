import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests: a real browser against the site running locally in the
 * Workers runtime, in "e2e" mode. In that mode the Claude API is replaced by
 * e2e/mock-anthropic.mjs and the bot check is off, so a run costs nothing and
 * needs no secrets. The local database starts empty on every run.
 *
 * Ports 9133/9134 differ from the sister site's (9123/9124), so both suites
 * can run on one machine.
 */
const SITE_PORT = 9133;
const MOCK_PORT = 9134;

export default defineConfig({
  testDir: './e2e',
  // One worker: the specs share one local database (daily limits, monthly budget).
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  timeout: 60_000,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${SITE_PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'site',
      testMatch: /(pages|agents|consent)\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'advisor',
      testMatch: /(advisor|location)\.spec\.ts/,
      dependencies: ['site'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // Runs last: it uses up the daily allowance and the monthly budget.
      name: 'limits',
      testMatch: /limits\.spec\.ts/,
      dependencies: ['advisor'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'node e2e/mock-anthropic.mjs',
      url: `http://127.0.0.1:${MOCK_PORT}/__health`,
      reuseExistingServer: false,
      env: { MOCK_ANTHROPIC_PORT: String(MOCK_PORT) },
    },
    {
      command: `npx vite dev --mode e2e --port ${SITE_PORT} --strictPort`,
      url: `http://localhost:${SITE_PORT}/robots.txt`,
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
