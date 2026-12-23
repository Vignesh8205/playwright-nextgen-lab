import { test, expect } from '../../fixtures/lab.fixture.js';

/**
 * Feature: Accessibility-based element identification (Playwright 1.49.0 → 1.66.0)
 * Compares resilient semantic locators (getByRole + description, toMatchAriaSnapshot)
 * against fragile CSS selectors.
 */
test.describe('Phase 4 / AI & Agents: Accessibility-based identification', () => {
  test('locates a button by accessible description using getByRole({ description }) (1.60.0)', async ({
    labControlsPage,
    page,
  }) => {
    await labControlsPage.open();

    // New option in 1.60.0: match aria-describedby / accessible description
    const deployBtn = page.getByRole('button', {
      name: 'Deploy',
      description: /visible duplicate target/i,
    });
    await deployBtn.click();
    await expect(labControlsPage.deployStatus).toHaveText('Deployed visible target!');
  });

  test('validates semantic navigation structure with toMatchAriaSnapshot()', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toMatchAriaSnapshot(`
      - navigation "Primary navigation":
        - link "Home"
        - link "Login"
        - link "Dashboard"
        - link "Products"
        - link "Lab Controls"
        - link "WebMCP"
    `);
  });

  test('verifies PageAssertions.toMatchAriaSnapshot() at page level (1.60.0)', async ({ page }) => {
    await page.goto('/');
    await expect(page).toMatchAriaSnapshot(`
      - banner:
        - link "Playwright Feature Lab (1.66.1)"
      - main:
        - heading "Playwright 1.66.1 Feature Lab" [level=1]
    `);
  });
});
