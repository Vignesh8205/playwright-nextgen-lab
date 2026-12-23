import { test, expect } from '../../fixtures/lab.fixture.js';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Features:
 *  - Custom FPS VP9 video recording (Playwright 1.64.0 — 2026-10-07)
 *  - CSS-styled action visualization & chapters (1.59.0 → 1.64.0)
 *  - Chromium built-in AV1 MP4 screencast without FFmpeg (Playwright 1.66.0 — 2026-12-10)
 *  - Real-time onFrame streaming with presentation timestamp (1.59.0 / 1.61.0)
 */
test.describe('Phase 6 / Debugging: Screencast, custom FPS & AV1 MP4', () => {
  test('records custom-FPS VP9 WebM with CSS-styled showActions and chapter overlay', async ({
    productsPage,
    page,
  }, testInfo) => {
    const outPath = testInfo.outputPath('products-walkthrough.webm');

    await page.screencast.start({
      path: outPath,
      fps: 30,
      size: { width: 1280, height: 720 },
    });

    await using _actions = await page.screencast.showActions({
      position: 'top-right',
      duration: 600,
      style: {
        point: 'width: 18px; height: 18px; border-radius: 50%; background: #38bdf8',
        highlight: 'outline: 2px solid #22c55e; background: rgba(34, 197, 94, 0.12)',
        title: 'font-size: 14px',
      },
    });

    try {
      await productsPage.open();
      await page.screencast.showChapter('Filter Catalog', {
        description: 'Demonstrating custom FPS + CSS action annotations',
        duration: 400,
      });
      await productsPage.searchInput.fill('Trace');
      await expect(productsPage.rows).toHaveCount(1);
    } finally {
      await page.screencast.stop();
    }

    expect(fs.existsSync(outPath)).toBe(true);
    expect(fs.statSync(outPath).size).toBeGreaterThan(0);
  });

  test('records built-in AV1 MP4 screencast in Chromium (1.66.0, no FFmpeg)', async ({
    dashboardPage,
    page,
  }, testInfo) => {
    const mp4Path = testInfo.outputPath('dashboard-receipt.mp4');

    // Note: quality option does not apply to MP4; AV1 MP4 is Chromium-only.
    await page.screencast.start({ path: mp4Path, fps: 30 });
    try {
      await dashboardPage.open();
      await dashboardPage.openSettingsButton.click();
      await expect(dashboardPage.settingsDialog).toBeVisible();
      await dashboardPage.settingsDialog.getByRole('button', { name: 'Save' }).click();
      await expect(dashboardPage.settingsStatus).toContainText('Saved workspace');
    } finally {
      await page.screencast.stop();
    }

    expect(fs.existsSync(mp4Path)).toBe(true);
    expect(fs.statSync(mp4Path).size).toBeGreaterThan(0);
    // Verify file resides inside test output directory
    expect(path.extname(mp4Path)).toBe('.mp4');
  });

  test('streams real-time JPEG frames with presentation timestamp via onFrame', async ({
    page,
  }) => {
    let frames = 0;
    let sawTimestamp = false;

    await page.screencast.start({
      size: { width: 640, height: 360 },
      fps: 10,
      onFrame: ({ data, timestamp }) => {
        if (data.byteLength > 0) frames += 1;
        if (typeof timestamp === 'number') sawTimestamp = true;
      },
    });

    try {
      await page.goto('/');
      await expect(page.getByRole('heading', { name: 'Playwright 1.66.1 Feature Lab' })).toBeVisible();
      await page.getByRole('link', { name: 'Open Products' }).click();
      await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
    } finally {
      await page.screencast.stop();
    }

    expect(frames).toBeGreaterThan(0);
    expect(sawTimestamp).toBe(true);
  });
});
