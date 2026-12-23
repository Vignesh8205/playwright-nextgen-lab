import { test, expect } from '../../fixtures/lab.fixture.js';

/**
 * Feature: page.getByRef() (Playwright 1.64.0 — 2026-10-07) + locator.normalize() (1.59.0)
 * Targets elements by ephemeral ARIA snapshot refs emitted in mode: 'ai',
 * then normalizes them into resilient role/label locators for production tests.
 */
test.describe('Phase 3 / Locators: page.getByRef() & normalize()', () => {
  test('reads an AI-mode ARIA snapshot, interacts via getByRef(), and normalizes the locator', async ({
    productsPage,
    page,
  }) => {
    await productsPage.open();
    await expect(productsPage.rows).toHaveCount(6);

    // 1. Capture AI-mode ARIA snapshot (includes [ref=e...] identifiers)
    const snapshot = await page.ariaSnapshot({ mode: 'ai' });
    expect(snapshot).toContain('Search products');

    // 2. Dynamically extract the ref for the "Search products" searchbox
    const match = snapshot.match(/searchbox "Search products" \[ref=(e\d+)\]/);
    expect(match, `Expected a ref for Search products in snapshot:\n${snapshot}`).not.toBeNull();
    const searchRef = match![1]!;

    // 3. Interact using page.getByRef() (1.64.0)
    const refLocator = page.getByRef(searchRef);
    await expect(refLocator).toBeVisible();
    await refLocator.fill('LockSmith');
    await expect(productsPage.rows).toHaveCount(1);

    // 4. Normalize the ephemeral ref into a durable user-facing locator (1.59.0)
    const normalized = await refLocator.normalize();
    const normalizedDesc = normalized.toString();
    expect(normalizedDesc).not.toContain('aria-ref');
    await normalized.fill('');
    await expect(productsPage.rows).toHaveCount(6);
  });
});
