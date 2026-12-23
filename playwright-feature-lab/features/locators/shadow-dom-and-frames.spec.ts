import { test, expect } from '../../fixtures/lab.fixture.js';

/**
 * Features:
 *  - Open Shadow DOM auto-piercing (Existing core Playwright)
 *  - page.content({ includeShadow: true }) (Playwright 1.64.0 — 2026-10-07)
 *  - Unassigned slot text excluded from ARIA snapshots (Breaking in 1.65.0 — 2026-11-05)
 *  - Selectorless page.frameLocator() (Playwright 1.63.0 — 2026-09-04)
 *  - Elements inside hidden iframes treated as hidden (Breaking in 1.64.0 — 2026-10-07)
 */
test.describe('Phase 3 / Locators: Shadow DOM & cross-frame improvements', () => {
  test('auto-pierces open shadow roots and serializes declarative shadow DOM with includeShadow', async ({
    labControlsPage,
    page,
  }) => {
    await labControlsPage.open();

    // Existing capability: Playwright pierces open shadow roots automatically
    await labControlsPage.shadowPanel.getByRole('button', { name: 'Trigger Shadow Pulse' }).click();
    await expect(labControlsPage.shadowStatus).toHaveText('Shadow pulse received!');

    // New in 1.64.0: includeShadow serializes open shadow roots as declarative Shadow DOM
    const htmlWithoutShadow = await page.content();
    const htmlWithShadow = await page.content({ includeShadow: true });

    expect(htmlWithoutShadow).not.toContain('shadowrootmode="open"');
    expect(htmlWithShadow).toContain('shadowrootmode="open"');
    expect(htmlWithShadow).toContain('Trigger Shadow Pulse');
  });

  test('excludes unassigned slot text from ARIA snapshots (1.65.0 breaking change)', async ({
    labControlsPage,
  }) => {
    await labControlsPage.open();

    const aria = await labControlsPage.shadowPanel.ariaSnapshot();
    expect(aria).toContain('Shadow Telemetry');
    expect(aria).toContain('Trigger Shadow Pulse');
    expect(aria).not.toContain('Unassigned slot noise text');
  });

  test('locates inside any frame with selectorless frameLocator() and treats hidden iframe content as hidden', async ({
    labControlsPage,
    page,
  }) => {
    await labControlsPage.open();

    // New in 1.63.0: selectorless frameLocator() searches across the frame subtree (including main frame!)
    // Use a locator unique to the iframe so it resolves cleanly inside the embedded frame.
    await page.frameLocator().getByRole('button', { name: 'Ping Frame' }).click();
    await expect(page.frameLocator().locator('#iframe-status')).toHaveText('Frame pinged!');

    // Breaking in 1.64.0: elements inside a hidden iframe (visibility: hidden) are considered hidden
    const hiddenIframeBtn = page.frameLocator('iframe.hidden-frame').locator('#hidden-frame-btn');
    await expect(hiddenIframeBtn).toBeHidden();
  });
});
