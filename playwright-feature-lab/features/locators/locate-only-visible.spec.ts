import { test, expect } from '../../fixtures/lab.fixture.js';

/**
 * Features:
 *  - locator.visible() (Playwright 1.63.0 — 2026-09-04)
 *  - locateOnlyVisible option (Playwright 1.66.0 — 2026-12-10)
 */
test.describe('Phase 3 / Locators: default visibility behavior vs locator.visible()', () => {
  test('default mode counts hidden and visible elements; .visible() filters them cleanly', async ({
    labControlsPage,
  }) => {
    await labControlsPage.open();

    // Default (locateOnlyVisible: false): matches all 4 DOM nodes (2 hidden + 2 visible)
    await expect(labControlsPage.duplicateItems).toHaveCount(4);
    await expect(labControlsPage.duplicateItems.first()).toHaveText('Hidden Item Alpha');

    // Recommended replacement for CSS `:visible` (1.63.0)
    const visibleItems = labControlsPage.duplicateItems.visible();
    await expect(visibleItems).toHaveCount(2);
    await expect(visibleItems.first()).toHaveText('Visible Item Gamma');
  });
});

test.describe('Phase 3 / Locators: locateOnlyVisible: true (1.66.0)', () => {
  test.use({ locateOnlyVisible: true });

  test('makes locators, .first(), .last(), and .nth() operate only on visible elements', async ({
    labControlsPage,
    page,
  }) => {
    await labControlsPage.open();

    // Only the 2 visible duplicates are matched without chaining .visible()
    await expect(labControlsPage.duplicateItems).toHaveCount(2);
    await expect(labControlsPage.duplicateItems.first()).toHaveText('Visible Item Gamma');
    await expect(labControlsPage.duplicateItems.last()).toHaveText('Visible Item Delta');

    // Resolves uniquely to the visible Deploy button (no strict mode conflict with hidden duplicates!)
    await page.getByRole('button', { name: 'Deploy' }).click();
    await expect(labControlsPage.deployStatus).toHaveText('Deployed visible target!');

    // Explicit visibility filter takes precedence over locateOnlyVisible: true
    await expect(labControlsPage.duplicateItems.filter({ visible: false })).toHaveCount(2);
  });
});
