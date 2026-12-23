import { test, expect } from '../../fixtures/lab.fixture.js';

/**
 * Feature: AI-mode ARIA snapshots & JSON output (Playwright 1.59.0 → 1.66.0)
 * Covers:
 *  - page.ariaSnapshot({ mode: 'ai', depth, boxes }) (1.59.0 / 1.60.0)
 *  - page.ariaSnapshotJSON(...) (1.63.0)
 *  - 1.66.0 breaking changes: [required], <option label>, relative links, iframe /baseURI
 */
test.describe('Phase 4 / AI & Agents: AI-mode ARIA snapshots', () => {
  test('captures AI-mode ARIA snapshot with refs, bounding boxes, and iframe /baseURI (1.66.0)', async ({
    labControlsPage,
    page,
  }) => {
    await labControlsPage.open();

    const aiSnapshot = await page.ariaSnapshot({ mode: 'ai', depth: 5, boxes: true });
    expect(aiSnapshot).toMatch(/\[ref=e\d+\]/);
    expect(aiSnapshot).toMatch(/\[box=\d+,\d+,\d+,\d+\]/);
    // 1.66.0: iframe nodes include /baseURI or relative link URIs are shortened
    expect(aiSnapshot).toContain('iframe');
  });

  test('includes [required] on required inputs and label text for <option label> (1.66.0)', async ({
    loginPage,
    productsPage,
    page,
  }) => {
    await loginPage.open();
    const loginAria = await page.ariaSnapshot();
    expect(loginAria).toContain('[required]');

    await productsPage.open();
    const selectAria = await productsPage.categorySelect.ariaSnapshot();
    // 1.66.0: <option label="Observability Tools">Observability</option> uses label attribute
    expect(selectAria).toContain('Observability Tools');
  });

  test('returns structured JSON via page.ariaSnapshotJSON() (1.63.0)', async ({ productsPage, page }) => {
    await productsPage.open();
    await expect(productsPage.rows).toHaveCount(6);

    const json = await page.ariaSnapshotJSON({ mode: 'ai', depth: 3 });
    expect(json).toBeTruthy();
    expect(typeof json).toBe('object');
  });
});
