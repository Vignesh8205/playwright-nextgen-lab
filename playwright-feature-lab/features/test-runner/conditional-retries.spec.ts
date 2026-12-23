import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Features:
 *  - Conditional retries (Playwright 1.66.0 — 2026-12-10)
 *  - Deferred retry strategy (Playwright 1.66.0 — 2026-12-10)
 *
 * Run with its dedicated config:
 *   npx playwright test -c features/test-runner/conditional-retries.config.ts
 *
 * Expected order with workers=1 and retryStrategy='deferred':
 *   1. "flaky infra test" attempt 0 -> fails with "Transient infra glitch"
 *   2. "independent fast test" attempt 0 -> PASSES BEFORE the retry runs!
 *   3. "flaky infra test" retry 1 -> PASSES (and verifies order log)
 */
const orderFile = path.join(process.cwd(), 'test-results', 'deferred-retry-order.json');

function recordEvent(label: string): string[] {
  fs.mkdirSync(path.dirname(orderFile), { recursive: true });
  const existing: string[] = fs.existsSync(orderFile)
    ? (JSON.parse(fs.readFileSync(orderFile, 'utf8')) as string[])
    : [];
  existing.push(label);
  fs.writeFileSync(orderFile, JSON.stringify(existing, null, 2));
  return existing;
}

test.describe('Phase 5 / Test Runner: Conditional & deferred retries (1.66.0)', () => {
  test('flaky infra test retries only when error matches condition', async ({}, testInfo) => {
    test.skip(
      testInfo.project.name !== 'deferred-retries',
      'Run with -c features/test-runner/conditional-retries.config.ts',
    );

    if (testInfo.retry === 0) {
      fs.rmSync(orderFile, { force: true });
      recordEvent('infra-attempt-0');
      throw new Error('Transient infra glitch: simulated worker reset');
    }

    const events = recordEvent(`infra-retry-${testInfo.retry}`);
    expect(events).toContain('infra-attempt-0');
    expect(events).toContain('fast-test-attempt-0');
    expect(events.indexOf('fast-test-attempt-0')).toBeLessThan(events.indexOf('infra-retry-1'));
  });

  test('independent fast test runs before deferred retries', async ({}, testInfo) => {
    test.skip(
      testInfo.project.name !== 'deferred-retries',
      'Run with -c features/test-runner/conditional-retries.config.ts',
    );

    const events = recordEvent('fast-test-attempt-0');
    expect(events[0]).toBe('infra-attempt-0');
  });
});
