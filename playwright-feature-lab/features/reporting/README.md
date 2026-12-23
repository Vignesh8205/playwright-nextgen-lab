# Phase 6 — Reporting Guide

Run independently:
```bash
npx playwright test -c features/reporting/only-failures.config.ts
```

## 1. `failures` Reporter (`1.65.0`, `2026-11-05`)
- **What:** Prints failures and successful retries as they happen plus a final summary — zero passing-test progress noise.
- **Why:** Large CI logs stay readable and actionable.

## 2. `onlyFailures` Option (`1.65.0`, `2026-11-05`)
- **What:** Supported by `html`, `json`, and `junit` reporters to keep **only** unexpected failures, flaky tests, and interrupted tests.
- **1.66.0 JUnit addition:** `addFileAttribute` + `fileRoot` include test file paths in JUnit XML.
- **Exercise:** Inspect `test-results/only-failures-reports/results.json` and `junit.xml` after running the config — verify the clean passing test is omitted and the flaky test is retained.
