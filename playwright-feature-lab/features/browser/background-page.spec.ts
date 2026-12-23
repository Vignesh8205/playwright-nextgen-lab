import { test, expect } from '../../fixtures/lab.fixture.js';

/**
 * Feature: context.newPage({ background: true }) (Playwright 1.66.0 — 2026-12-10)
 * Opens a new tab/page without selecting it or bringing it to the front.
 */
test.describe('Phase 3 / Browser: background page opening (1.66.0)', () => {
  test('opens a secondary page in the background while keeping context pages usable', async ({
    context,
    page,
  }) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    // Open a background page without stealing focus/selection from the foreground page
    const bgPage = await context.newPage({ background: true });
    try {
      await bgPage.goto('/products');
      await expect(bgPage.getByRole('heading', { name: 'Products' })).toBeVisible();
      await expect(bgPage.locator('tbody tr')).toHaveCount(6);

      // Both pages exist independently in the same context
      expect(context.pages()).toHaveLength(2);
      await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    } finally {
      await bgPage.close();
    }

    expect(context.pages()).toHaveLength(1);
  });
});
