import { chromium } from '@playwright/test';
import net from 'node:net';
import { test, expect } from '../../fixtures/lab.fixture.js';
import { demoUrl } from '../../utils/env.js';

/**
 * Feature: Browser profile & CDP connections (Playwright 1.66.0 — 2026-12-10)
 *
 * Automated demo: launches a Chromium process with an ephemeral remote-debugging port
 * and attaches via chromium.connectOverCDP(..., { isLocal: true, noDefaults: true }).
 *
 * Note on 1.66.0 profile URLs (documented — interactive UI required for extension://):
 *   await chromium.connectOverCDP('extension://chrome', { timeout: 120_000 });
 *   await chromium.connectOverCDP('extension://chrome/Profile 1');
 *   await chromium.connectOverCDP('remote-debugging://msedge?userDataDir=...');
 * `extension://` opens the Playwright Chrome Extension tab-picker page, so it cannot
 * run unattended in headless CI.
 */
async function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        server.close(() => reject(new Error('Failed to allocate TCP port')));
        return;
      }
      const port = address.port;
      server.close(() => resolve(port));
    });
    server.on('error', reject);
  });
}

test.describe('Phase 3 / Browser: CDP & profile connections', () => {
  test('connects to an existing Chromium instance over CDP with isLocal & noDefaults', async () => {
    const port = await getFreePort();
    const launched = await chromium.launch({
      headless: true,
      args: [`--remote-debugging-port=${port}`],
    });

    try {
      const attached = await chromium.connectOverCDP(`http://127.0.0.1:${port}`, {
        isLocal: true,
        noDefaults: true,
      });

      try {
        expect(attached.isConnected()).toBe(true);
        const context = attached.contexts()[0] ?? (await attached.newContext());
        const page = await context.newPage();
        await page.goto(demoUrl('/products'));
        await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
        await page.close();
      } finally {
        await attached.close();
      }
    } finally {
      await launched.close();
    }
  });
});
