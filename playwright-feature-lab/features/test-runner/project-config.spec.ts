import { test, expect } from '@playwright/test';

/**
 * Features:
 *  - Project-specific webServer (Playwright 1.66.0 — 2026-12-10)
 *  - TestProject.default: false (Playwright 1.64.0 — 2026-10-07)
 *  - FullConfig.filteredProjects (Playwright 1.64.0 — 2026-10-07)
 *  - FullProject.workers & FullProject.webServer (Playwright 1.66.0 — 2026-12-10)
 *
 * Run:
 *   npx playwright test -c features/test-runner/project-webserver.config.ts
 *   npx playwright test -c features/test-runner/project-webserver.config.ts --project=no-server
 *   npx playwright test -c features/test-runner/project-webserver.config.ts --project="*"
 */
test('reads project-level workers and webServer metadata', async ({}, testInfo) => {
  expect(typeof testInfo.project.workers).toBe('number');
  expect(testInfo.project.workers).toBeGreaterThanOrEqual(1);

  if (testInfo.project.name === 'local-app') {
    expect(testInfo.project.webServer).toHaveLength(1);
  } else {
    expect(testInfo.project.webServer ?? []).toHaveLength(0);
  }
});
