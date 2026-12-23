import { test, expect } from '../../fixtures/lab.fixture.js';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Features:
 *  - Named test locks (Playwright 1.63.0 — 2026-09-04)
 *  - test.describe.configure({ lock }) (Playwright 1.64.0 — 2026-10-07)
 *  - Built-in '-exclusive-' lock (Playwright 1.65.0 — 2026-11-05)
 *  - testInfo.locks metadata (Playwright 1.66.0 — 2026-12-10)
 */
const activeFile = path.join(process.cwd(), 'test-results', 'lock-holder.txt');

test.describe('Phase 5 / Test Runner: Named locks & testInfo.locks', () => {
  test(
    'acquires shared-account lock (writer A) and verifies testInfo.locks',
    { lock: 'shared-account' },
    async ({ page }, testInfo) => {
      expect(testInfo.locks).toContain('shared-account');
      fs.mkdirSync(path.dirname(activeFile), { recursive: true });
      expect(fs.existsSync(activeFile)).toBe(false);

      fs.writeFileSync(activeFile, testInfo.title);
      try {
        await page.goto('/dashboard');
        await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
      } finally {
        fs.rmSync(activeFile, { force: true });
      }
    },
  );

  test(
    'acquires shared-account lock (writer B) without overlapping writer A',
    { lock: 'shared-account' },
    async ({ page }, testInfo) => {
      expect(testInfo.locks).toContain('shared-account');
      fs.mkdirSync(path.dirname(activeFile), { recursive: true });
      expect(fs.existsSync(activeFile)).toBe(false);

      fs.writeFileSync(activeFile, testInfo.title);
      try {
        await page.goto('/products');
        await expect(page.locator('tbody tr')).toHaveCount(6);
      } finally {
        fs.rmSync(activeFile, { force: true });
      }
    },
  );
});

// Add lock to every test inside this block (1.64.0)
test.describe('Phase 5 / Test Runner: Group lock via describe.configure', () => {
  test.describe.configure({ lock: 'billing-env' });

  test('inherits billing-env lock from describe block', async ({}, testInfo) => {
    expect(testInfo.locks).toContain('billing-env');
  });
});

test('runs solo with built-in -exclusive- lock (1.65.0)', { lock: '-exclusive-' }, async ({
  request,
}, testInfo) => {
  expect(testInfo.locks).toContain('-exclusive-');
  const res = await request.get('/api/health');
  await expect(res).toBeOK();
});
