import { test, expect } from '../../fixtures/lab.fixture.js';

/**
 * Feature: WebMCP integration — page.webmcp (Playwright 1.64.0 — 2026-10-07)
 *
 * IMPORTANT: While Playwright's `page.webmcp` / `frame.webmcp` API is shipped in 1.64+,
 * the underlying browser WebMCP API (`navigator.modelContext`) is EXPERIMENTAL and
 * requires Chromium to be launched with `--enable-features=WebMCP` (WebKit unsupported).
 */
test.use({
  launchOptions: {
    args: ['--enable-features=WebMCP'],
  },
});

test.describe('Phase 4 / AI & Agents: WebMCP (1.64.0, flag-gated)', () => {
  test('lists registered WebMCP tools and invokes them via page.webmcp', async ({ page }) => {
    await page.goto('/webmcp');
    await expect(page.locator('#webmcp-status')).toContainText('Registered 2 WebMCP tool(s).');

    const tools = await page.webmcp.tools();
    const names = tools.map((t) => t.name);
    expect(names).toEqual(expect.arrayContaining(['search_products', 'calculate_total']));

    // Invoke pure calculation tool
    const calcResult = (await page.webmcp.callTool('calculate_total', {
      price: 149,
      quantity: 3,
    })) as { content: Array<{ type: string; text: string }> };
    expect(calcResult.content[0]?.text).toBe('447');

    // Invoke API-backed product search tool
    const searchResult = (await page.webmcp.callTool('search_products', {
      query: 'Aria',
    })) as { content: Array<{ type: string; text: string }> };
    const parsed = JSON.parse(searchResult.content[0]?.text ?? '{}') as {
      count: number;
      items: Array<{ name: string }>;
    };
    expect(parsed.count).toBe(1);
    expect(parsed.items[0]?.name).toBe('Aria Guard Kit');
  });
});
