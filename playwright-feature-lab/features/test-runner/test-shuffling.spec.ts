import { test, expect } from '../../fixtures/lab.fixture.js';

/**
 * Feature: Test order shuffling — `--shuffle [seed]` (Playwright 1.64.0 — 2026-10-07)
 *
 * Run with:
 *   npx playwright test features/test-runner/test-shuffling.spec.ts --shuffle
 *   npx playwright test features/test-runner/test-shuffling.spec.ts --shuffle 271828182
 *
 * Notice Playwright prints the seed so you can reproduce order-dependent failures.
 */
test.describe('Phase 5 / Test Runner: Test shuffling (--shuffle)', () => {
  test('order-independent check A: home route', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Playwright 1.66.1 Feature Lab' })).toBeVisible();
  });

  test('order-independent check B: login route', async ({ loginPage }) => {
    await loginPage.open();
    await expect(loginPage.submitButton).toBeVisible();
  });

  test('order-independent check C: products route', async ({ productsPage }) => {
    await productsPage.open();
    await expect(productsPage.rows).toHaveCount(6);
  });

  test('order-independent check D: health API', async ({ request }) => {
    const res = await request.get('/api/health');
    await expect(res).toBeOK();
  });
});
