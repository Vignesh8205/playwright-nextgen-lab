import { defineConfig, devices } from '@playwright/test';

/**
 * Dedicated config demonstrating Playwright 1.66.0:
 *  - Conditional retry rules (`retries: [{ count, condition }]`)
 *  - Deferred retry strategy (`retryStrategy: 'deferred'`)
 */
export default defineConfig({
  testDir: '.',
  testMatch: 'conditional-retries.spec.ts',
  workers: 1,
  fullyParallel: false,
  retries: [
    { count: 0 },
    { count: 2, condition: /Transient infra glitch/ },
  ],
  retryStrategy: 'deferred',
  reporter: [['list']],
  projects: [
    {
      name: 'deferred-retries',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
});
