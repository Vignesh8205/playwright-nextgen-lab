import { test, expect } from '@playwright/test';
import { demoUrl } from '../../utils/env.js';

/**
 * Features:
 *  - APIRequestContext.addCookies / cookies / clearCookies (Playwright 1.64.0 — 2026-10-07)
 *  - Strict RFC 6265 cookie matching (Breaking in 1.65.0 — 2026-11-05)
 *  - RFC 6265 default path without trailing slash (Breaking in 1.66.0 — 2026-12-10)
 */
test.describe('Phase 7 / API: APIRequestContext cookie management (1.64.0–1.66.0)', () => {
  test('adds, inspects, sends, and clears cookies via APIRequestContext', async ({ request }) => {
    await request.addCookies([
      {
        name: 'lab_token',
        value: 'token_42',
        url: demoUrl('/api/cookies/inspect'),
      },
    ]);

    const cookies = await request.cookies(demoUrl('/api/cookies/inspect'));
    const added = cookies.find((c) => c.name === 'lab_token');
    expect(added).toBeDefined();
    expect(added?.value).toBe('token_42');

    const res = await request.get<{ cookies: Record<string, string> }>('/api/cookies/inspect');
    await expect(res).toBeOK();
    const payload = await res.json();
    expect(payload.cookies.lab_token).toBe('token_42');

    await request.clearCookies({ name: 'lab_token' });
    const afterClear = await request.cookies(demoUrl('/api/cookies/inspect'));
    expect(afterClear.find((c) => c.name === 'lab_token')).toBeUndefined();
  });

  test('uses RFC 6265 default path without trailing slash (1.66.0) and strict matching (1.65.0)', async ({
    request,
  }) => {
    await request.addCookies([
      {
        name: 'scoped_api',
        value: 'yes',
        url: demoUrl('/api/login'),
      },
    ]);

    const allCookies = await request.cookies();
    const scoped = allCookies.find((c) => c.name === 'scoped_api');
    // 1.66.0: "/api/login" yields default path "/api" instead of "/api/"
    expect(scoped?.path).toBe('/api');

    // 1.65.0 RFC 6265 strict matching: Path=/api matches /api/... but NOT /apiv2
    const matching = await request.cookies(demoUrl('/api/products'));
    const nonMatching = await request.cookies(demoUrl('/apiv2/products'));
    expect(matching.some((c) => c.name === 'scoped_api')).toBe(true);
    expect(nonMatching.some((c) => c.name === 'scoped_api')).toBe(false);
  });
});
