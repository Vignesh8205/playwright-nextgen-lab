# Playwright Breaking Changes (`1.58.0` → `1.66.1`)

Quick upgrade checklist verified from official `release-1.66` release notes. Hands-on verification demos are added in Phase 7.

## 1.66.0 (`2026-12-10`)
- `locator.waitForFunction()` awaits returned promises before checking truthiness; rejected promises fail the call.
- ARIA snapshots include `[required]` for native `required` or `aria-required="true"`.
- Accessible names of `<option>` and `<optgroup>` prefer their `label` attribute when present.
- AI-mode ARIA snapshots shorten link URLs relative to `document.baseURI` and include `/baseURI` on iframe nodes.
- Cookies added with a `url` use the RFC 6265 default path without a trailing slash (`/api`, not `/api/`).

## 1.65.0 (`2026-11-05`)
- TypeScript class fields obey `useDefineForClassFields` (default enabled for `ES2022+` / omitted target).
- Actions wait for target elements to be **not inert**.
- Sharded runs fail with `"No tests found"` if zero tests match across all shards (`--pass-with-no-tests` overrides).
- Strict RFC 6265 cookie matching in `BrowserContext.cookies()` / `APIRequestContext.cookies()` and nameless cookie handling.
- Proxy credentials are no longer sent to websites (use `httpCredentials`).
- Unrendered text (unassigned slot text, closed `<details>` direct text) is excluded from accessible names & ARIA snapshots.
- `APIRequestContext` string/`URLSearchParams` `params` append instead of replacing URL query strings.
- `APIRequestContext` matches `application/json` case-insensitively with parameters and JSON-encodes malformed JSON strings.
- `.css`/`.less`/`.scss` imports load as empty modules (files must exist).
- Node.js 20 no longer tested (use Node.js 22, 24, or 26).

## 1.64.0 (`2026-10-07`)
- `screen` property forwarded from device descriptors (opt out with `screen: undefined`).
- JSX follows `tsconfig.json`.
- `--update-snapshots=missing` now passes when only missing snapshots are created.
- Elements inside hidden iframes are treated as hidden.

## 1.63.0 (`2026-09-04`)
- `@playwright/experimental-ct-react` / `react17` / `vue` frozen (stories model replaces them).
- Ubuntu 20.04 dropped.

## 1.62.0 (`2026-07-24`)
- Headless clipboard isolated from OS clipboard.
- Debian 11 dropped.

## 1.60.0 (`2026-05-11`)
- Removed deprecated `Locator.ariaRef()`, `exposeBinding` `handle`, `connect`/`connectOverCDP` `logger`, `videosPath`/`videoSize`.
- Error on overriding non-option fixtures or `workers <= 0`.

## 1.59.0 (`2026-04-01`)
- macOS 14 WebKit dropped; `@playwright/experimental-ct-svelte` removed; JUnit distinguishes `<failure>` vs `<error>`.

## 1.58.0 (`2026-01-23`)
- Removed `_react`, `_vue`, `:light` selector engines and `launch({ devtools })`; macOS 13 WebKit dropped.
