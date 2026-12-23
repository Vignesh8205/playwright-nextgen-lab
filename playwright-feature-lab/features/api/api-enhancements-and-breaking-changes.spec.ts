import { test, expect } from '../../fixtures/lab.fixture.js';

interface EchoResponse {
  contentType: string;
  query: Record<string, string>;
  rawBody: string;
}

interface ProductsResponse {
  count: number;
  items: Array<{ id: string; name: string }>;
}

/**
 * Features & Breaking Changes verified live:
 *  - Typed request.get<T>() (1.63.0), response.timing() (1.62.0), response.serverAddr() (1.61.0)
 *  - URLSearchParams / string `params` append instead of replace (Breaking in 1.65.0)
 *  - `application/json; charset=UTF-8` JSON-encodes malformed JSON strings (Breaking in 1.65.0)
 *  - `locator.waitForFunction()` awaits returned promises (Breaking in 1.66.0)
 *  - Actions wait for elements to be non-inert (Breaking in 1.65.0)
 */
test.describe('Phase 7 / API & Breaking Changes (1.61.0–1.66.0)', () => {
  test('uses typed request.get<T>(), timing(), and serverAddr()', async ({ request }) => {
    const res = await request.get<ProductsResponse>('/api/products');
    await expect(res).toBeOK();

    const data = await res.json();
    expect(data.count).toBe(6);

    const timing = res.timing();
    expect(timing.responseEnd).toBeGreaterThanOrEqual(0);

    const addr = await res.serverAddr();
    expect(addr?.ipAddress).toBeTruthy();
    expect(addr?.port).toBeGreaterThan(0);
  });

  test('appends string/URLSearchParams params instead of replacing URL query (1.65.0)', async ({
    request,
  }) => {
    const res = await request.post<EchoResponse>('/api/echo?existing=1', {
      params: new URLSearchParams({ added: '2' }),
      data: { ok: true },
    });
    const echo = await res.json();
    expect(echo.query).toEqual({ existing: '1', added: '2' });
  });

  test('JSON-encodes malformed string for application/json; charset=UTF-8 while Buffer stays raw (1.65.0)', async ({
    request,
  }) => {
    const rawMalformed = '{not-json';

    const encodedRes = await request.post<EchoResponse>('/api/echo', {
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      data: rawMalformed,
    });
    const encodedEcho = await encodedRes.json();
    // 1.65.0: non-JSON string under application/json* gets JSON-encoded (quoted)
    expect(encodedEcho.rawBody).toBe(JSON.stringify(rawMalformed));

    const bufferRes = await request.post<EchoResponse>('/api/echo', {
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      data: Buffer.from(rawMalformed, 'utf8'),
    });
    const bufferEcho = await bufferRes.json();
    // Passing Buffer preserves exact raw bytes
    expect(bufferEcho.rawBody).toBe(rawMalformed);
  });

  test('locator.waitForFunction() awaits async predicates before resolving (1.66.0)', async ({
    labControlsPage,
  }) => {
    await labControlsPage.open();
    await labControlsPage.armAsyncButton.click();

    await labControlsPage.asyncTarget.waitForFunction(async (el) => {
      await Promise.resolve();
      return el.getAttribute('data-ready') === 'true';
    });

    await expect(labControlsPage.asyncTarget).toHaveText('Ready');
  });

  test('actions wait until an inert region becomes interactive (1.65.0)', async ({
    dashboardPage,
  }) => {
    await dashboardPage.open();
    await expect(dashboardPage.inertRegion).toHaveAttribute('inert', '');

    // Toggle inert off asynchronously via browser timer; Playwright waits for non-inert actionability
    await dashboardPage.page.evaluate(() => {
      window.setTimeout(() => {
        document.getElementById('inert-region')?.removeAttribute('inert');
      }, 150);
    });

    await dashboardPage.inertActionButton.click();
    await expect(dashboardPage.inertStatus).toHaveText('Protected preference saved!');
  });
});
