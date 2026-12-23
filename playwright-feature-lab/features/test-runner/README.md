# Phase 5 — Test Runner Improvements Guide

Run demos independently:
```bash
npx playwright test features/test-runner/test-locks.spec.ts
npx playwright test -c features/test-runner/conditional-retries.config.ts
npx playwright test features/test-runner/test-shuffling.spec.ts --shuffle 271828182
npx playwright test -c features/test-runner/project-webserver.config.ts --project=no-server
```

## 1. Conditional Retries (`1.66.0`, `2026-12-10`)
- **What:** `retries` accepts `Array<{ count: number; condition?: RegExp }>` on config/project. Largest matching `count` wins; the **latest** failed attempt determines matching rules.
- **Why:** Retry genuine infra crashes more aggressively without masking deterministic product assertion bugs behind retries.
- **Traditional vs New:** Blanket `retries: 2` → targeted rules `{ count: 0 }, { count: 3, condition: /Target crashed|ECONNRESET/ }`.
- **Exercise:** Add a test throwing `'Assertion mismatch'` in `conditional-retries.spec.ts` and confirm it does **not** retry.

## 2. Deferred Retry Strategy (`1.66.0`, `2026-12-10`)
- **What:** `retryStrategy: 'deferred'` runs retries **after** all primary tests finish, in parallel up to the worker limit (vs `'immediate'` default or `'isolated'` sequential single-worker from `1.62.0`).
- **Why:** Gets fast feedback on every unique test before spending CI minutes retrying flaky ones.
- **Exercise:** Switch `retryStrategy` to `'immediate'` temporarily in `conditional-retries.config.ts` and observe the order assertion fail!

## 3. Test Locks (`1.63.0`–`1.66.0`)
- **What:** Named `{ lock: 'shared-account' }` (`1.63.0`), `test.describe.configure({ lock })` (`1.64.0`), built-in `'-exclusive-'` (`1.65.0`), and `testInfo.locks` (`1.66.0`).
- **Why:** Replaces coarse `workers: 1` or `serial` mode — only tests touching the shared resource serialize; everything else stays parallel.
- **Note:** `testInfo.locks` reports declared/inherited locks (not whether the lock is currently held).

## 4. Test Shuffling (`1.64.0`, `2026-10-07`)
- **What:** `--shuffle` (or `--shuffle <seed>`) randomizes test execution order and prints the seed for exact reproduction.
- **Why:** Surfaces hidden cross-test state pollution early.

## 5. Project-Specific `webServer` & Config (`1.64.0`–`1.66.0`)
- **What:** `TestProject.webServer` starts only when that project (or a dependent) is selected. `TestProject.default: false` skips a project unless explicitly passed (`--project=name` or `--project="*"`). `FullProject.workers`, `FullProject.webServer`, and `FullConfig.filteredProjects` expose resolved metadata to reporters/hooks.
- **Limitation:** Project `webServer` starts **after** `globalSetup` and stops **before** `globalTeardown`.
