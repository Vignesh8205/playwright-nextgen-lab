import { chromium } from '@playwright/test';
import net from 'node:net';
import { test, expect } from '../../fixtures/lab.fixture.js';
import { demoUrl } from '../../utils/env.js';

/**
 * Features:
 *  - launchServer({ allowedHosts }) (Playwright 1.66.0 — 2026-12-10)
 *    Each value must match the exact Host header including port when present.
 *  - Latest bundled browser & Node.js runtime support (1.65.0 / 1.66.1)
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
      const { port } = address;
      server.close(() => resolve(port));
    });
    server.on('error', reject);
  });
}

test.describe('Phase 7 / Browser: launchServer allowedHosts & runtime versions', () => {
  test('launches a Playwright server with exact allowedHosts (host:port) and connects', async () => {
    const port = await getFreePort();
    const server = await chromium.launchServer({
      headless: true,
      host: '127.0.0.1',
      port,
      allowedHosts: [`127.0.0.1:${port}`],
    });

    try {
      const browser = await chromium.connect(server.wsEndpoint());
      try {
        expect(browser.isConnected()).toBe(true);
        const majorChromium = Number(browser.version().split('.')[0]);
        expect(majorChromium).toBeGreaterThanOrEqual(160);

        const context = await browser.newContext();
        const page = await context.newPage();
        await page.goto(demoUrl('/'));
        await expect(page.getByRole('heading', { name: 'Playwright 1.66.1 Feature Lab' })).toBeVisible();
        await context.close();
      } finally {
        await browser.close();
      }
    } finally {
      await server.close();
    }
  });

  test('rejects connections when Host header is not in allowedHosts (403 Forbidden)', async () => {
    const server = await chromium.launchServer({
      headless: true,
      host: '127.0.0.1',
      allowedHosts: ['proxy.internal:3000'],
    });

    try {
      await expect(chromium.connect(server.wsEndpoint())).rejects.toThrow(/403 Forbidden/);
    } finally {
      await server.close();
    }
  });

  test('runs on a supported Node.js version (22+, Node 20 dropped in 1.65.0)', async () => {
    const nodeMajor = Number(process.versions.node.split('.')[0]);
    expect(nodeMajor).toBeGreaterThanOrEqual(22);
  });
});
