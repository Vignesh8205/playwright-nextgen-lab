import { test, expect } from '@playwright/test';

/**
 * Companion spec for features/reporting/only-failures.config.ts.
 * Run with:
 *   npx playwright test -c features/reporting/only-failures.config.ts
 *
 * Expect test-results/only-failures-reports/results.json to OMIT the clean pass
 * and RETAIN only the flaky test that failed on attempt 0 and passed on retry #1.
 */
test.describe('Phase 6 / Reporting: failures & onlyFailures (1.65.0)', () => {
  test('clean passing test (excluded from onlyFailures reports)', async () => {
    expect(2 + 2).toBe(4);
  });

  test('flaky test retained in onlyFailures reports', async ({}, testInfo) => {
    test.skip(
      testInfo.project.name !== 'reporting-demo',
      'Run with -c features/reporting/only-failures.config.ts',
    );
    if (testInfo.retry === 0) {
      throw new Error('Simulated transient flake for onlyFailures demonstration');
    }
    expect(testInfo.retry).toBe(1);
  });
});
