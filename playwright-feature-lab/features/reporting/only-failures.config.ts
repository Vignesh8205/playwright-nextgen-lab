import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';

/**
 * Dedicated config demonstrating Playwright 1.65.0 & 1.66.0 reporting features:
 *  - `failures` reporter (1.65.0): streams failures/retries without progress noise
 *  - `onlyFailures: true` (1.65.0): HTML, JSON, JUnit keep only failed/flaky/interrupted
 *  - JUnit `addFileAttribute` + `fileRoot` (1.66.0)
 */
const reportDir = path.join(process.cwd(), 'test-results', 'only-failures-reports');

export default defineConfig({
  testDir: '.',
  testMatch: 'only-failures.spec.ts',
  workers: 1,
  retries: 1,
  reporter: [
    ['failures'],
    ['json', { outputFile: path.join(reportDir, 'results.json'), onlyFailures: true }],
    [
      'junit',
      {
        outputFile: path.join(reportDir, 'junit.xml'),
        onlyFailures: true,
        addFileAttribute: true,
        fileRoot: process.cwd(),
      },
    ],
    ['html', { outputFolder: path.join(process.cwd(), 'playwright-report', 'only-failures'), open: 'never', onlyFailures: true }],
  ],
  projects: [
    {
      name: 'reporting-demo',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
