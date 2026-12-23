import { chromium } from '@playwright/test';
import { test, expect } from '../../fixtures/lab.fixture.js';
import { demoUrl } from '../../utils/env.js';

/**
 * Feature: Agent interoperability via browser.bind() / browser.unbind() (Playwright 1.59.0)
 * Allows external clients — including `npx playwright mcp --endpoint=<name>`,
 * `npx playwright cli attach <name>`, and other Playwright processes — to share
 * a live browser session over WebSocket or a named pipe.
 */
test.describe('Phase 4 / AI & Agents: browser.bind() interoperability (1.59.0)', () => {
  test('binds a live Chromium instance so a second client can connect and inspect it', async () => {
    const serverBrowser = await chromium.launch({ headless: true });

    try {
      const { endpoint } = await serverBrowser.bind('lab-agent-session', {
        host: '127.0.0.1',
        port: 0,
        workspaceDir: process.cwd(),
      });

      expect(endpoint).toMatch(/^ws:\/\/127\.0\.0\.1:\d+/);

      // Simulate an AI agent / CLI / MCP client connecting to the bound browser
      const agentClient = await chromium.connect(endpoint);
      try {
        const context = await agentClient.newContext();
        const page = await context.newPage();
        await page.goto(demoUrl('/products'));
        await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
        await expect(page.locator('tbody tr')).toHaveCount(6);
        await context.close();
      } finally {
        await agentClient.close();
      }

      await serverBrowser.unbind();
    } finally {
      await serverBrowser.close();
    }
  });
});
