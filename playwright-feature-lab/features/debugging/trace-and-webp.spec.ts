import { test, expect } from '../../fixtures/lab.fixture.js';
import fs from 'node:fs';

/**
 * Features:
 *  - Trace snapshots: { dom, aria, screen } & Display Aria mode (Playwright 1.63.0)
 *  - test.step() subtitle & params metadata (Playwright 1.63.0)
 *  - WebP lossless/lossy screenshots (Playwright 1.62.0 / 1.64.0)
 *  - Blink comparison mode in Trace Viewer & HTML report (Playwright 1.66.0)
 */
test.describe('Phase 6 / Debugging: Trace Viewer snapshots & WebP screenshots', () => {
  test('captures trace with dom, aria, screen snapshots and step subtitle/params (1.63.0)', async ({
    context,
    loginPage,
    page,
  }, testInfo) => {
    const tracePath = testInfo.outputPath('aria-trace.zip');

    await context.tracing.start({
      screenshots: true,
      snapshots: { dom: true, aria: true, screen: true },
    });

    try {
      await test.step(
        'Open login page and fill credentials',
        async () => {
          await loginPage.open();
          await loginPage.fillDemoButton.click();
          await expect(loginPage.emailInput).toHaveValue('sdet@playwright.lab');
        },
        { subtitle: 'demo account', params: { email: 'sdet@playwright.lab' } },
      );
    } finally {
      await context.tracing.stop({ path: tracePath });
    }

    expect(fs.existsSync(tracePath)).toBe(true);
    expect(fs.statSync(tracePath).size).toBeGreaterThan(0);
  });

  test('captures lossless and lossy WebP screenshots (1.62.0 / 1.64.0)', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Playwright 1.66.1 Feature Lab' })).toBeVisible();

    const losslessPath = testInfo.outputPath('home-lossless.webp');
    const lossyPath = testInfo.outputPath('home-lossy.webp');

    const lossless = await page.screenshot({ path: losslessPath, type: 'webp', quality: 100 });
    const lossy = await page.screenshot({ path: lossyPath, type: 'webp', quality: 40 });

    // Validate WebP magic header ("RIFF....WEBP")
    // Note: On flat UI pages with solid colors, lossless WebP can actually beat lossy DCT in byte size!
    expect(lossless.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(lossless.subarray(8, 12).toString('ascii')).toBe('WEBP');
    expect(lossy.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(lossy.subarray(8, 12).toString('ascii')).toBe('WEBP');
    expect(lossless.byteLength).toBeGreaterThan(0);
    expect(lossy.byteLength).toBeGreaterThan(0);
    expect(lossy.byteLength).not.toBe(lossless.byteLength);
  });
});
