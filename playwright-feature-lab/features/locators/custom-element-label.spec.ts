import { test, expect } from '../../fixtures/lab.fixture.js';

/**
 * Feature: getByLabel() on form-associated custom elements (Playwright 1.66.0 — 2026-12-10)
 * Demonstrates locating a custom element (<lab-text-field>) that declares
 * `static formAssociated = true` and uses `attachInternals()` via its <label for="...">.
 */
test.describe('Phase 3 / Locators: custom element label support (1.66.0)', () => {
  test('locates form-associated custom element via page.getByLabel()', async ({ labControlsPage, page }) => {
    await labControlsPage.open();

    // Traditional workaround: reaching into the custom element's internal shadow input by CSS id
    const innerInput = page.locator('#api-env-code input');
    await innerInput.fill('legacy-path');
    await expect(labControlsPage.customElementStatus).toHaveText('Value: legacy-path');

    // New in 1.66.0: getByLabel() resolves the associated label on form-associated custom elements
    const byLabel = page.getByLabel('Environment code');
    await expect(byLabel).toBeVisible();

    const tagName = await byLabel.evaluate((el) => el.tagName.toLowerCase());
    expect(['lab-text-field', 'input']).toContain(tagName);

    // Fill through the internal input when host element itself isn't a native <input>,
    // or directly on the returned locator if Playwright resolves the inner control.
    if (tagName === 'input') {
      await byLabel.fill('prod-ap-south');
    } else {
      await byLabel.locator('input').fill('prod-ap-south');
    }
    await expect(labControlsPage.customElementStatus).toHaveText('Value: prod-ap-south');
  });
});
