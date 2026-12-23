# Learning Notes

Track personal takeaways, surprises, and interview talking points after each phase.

## Phase 1 — Research & Feature Catalog
- Latest stable verified: `@playwright/test` `1.66.1` (`2026-12-17`).
- Bun runtime (`1.65.0`) excluded per lab scope.
- `page.webmcp` (`1.64.0`) is real in Playwright, backed by experimental browser flag `--enable-features=WebMCP`.

## Phase 2 — Setup & Demo App
- `tsconfig.json` uses `"target": "ES2022"` and `"useDefineForClassFields": true`, so all Page Objects initialize locators inside constructors.
- `playwright.config.ts` uses the new `1.66.0` project-specific `webServer` configuration.
- Local demo server runs on zero extra dependencies (`node:http`) with API endpoints for auth, products, cookies, and echo tests.

## Phase 3 — Locators & Browser
- **Real bug caught:** `button { display: inline-flex; }` overrides the browser's `[hidden] { display: none; }` rule — `locateOnlyVisible: true` immediately caught that the `<button hidden>` was actually rendered visible! Added `[hidden] { display: none !important; }`.
- **Subtle `page.frameLocator()` behavior:** selectorless `page.frameLocator()` searches the **entire frame subtree including the main frame**, so generic roles like `getByRole('status')` will match main-page elements too. Use a uniquely scoped locator.
- `page.getByRef()` + `.normalize()` converts ephemeral AI refs into durable user-facing locators cleanly.
- `page.getByLabel()` resolves form-associated custom elements (`<lab-text-field>`) in Playwright `1.66.0`.
- `connectOverCDP` verified with local ephemeral debugging port (`isLocal: true`, `noDefaults: true`); `extension://chrome` requires manual tab selection via the Playwright Extension.

## Phase 4 — AI & Agent Capabilities
- Real WebMCP tools (`search_products`, `calculate_total`) registered and executed cleanly via `page.webmcp.tools()` and `page.webmcp.callTool()` using Chromium `--enable-features=WebMCP`.
- Worker-scoped fixture rule: `test.use({ launchOptions: ... })` must be placed at top level of a spec file, not inside `test.describe()`.
- Verified `1.66.0` ARIA snapshot updates (`[required]`, `<option label>` accessible name) and `ariaSnapshotJSON()` (`1.63.0`).
- Verified `browser.bind()` + `chromium.connect(endpoint)` multi-client interoperability (`1.59.0`).

## Phase 5 — Test Runner Improvements
- Verified conditional retries + `retryStrategy: 'deferred'` (`1.66.0`): attempt 0 fails → independent test passes → retry #1 runs after and passes (`1 flaky, 1 passed`).
- Gotcha: `testInfo.project.retries` normalizes rule arrays to a number at runtime; guard config-specific specs by `testInfo.project.name`.
- Verified named locks (`1.63.0`), `test.describe.configure({ lock })` (`1.64.0`), `'-exclusive-'` (`1.65.0`), and `testInfo.locks` (`1.66.0`).
- Verified `--shuffle 271828182` (`1.64.0`), `TestProject.default: false` (`1.64.0`), `FullConfig.filteredProjects`, `FullProject.workers`, and project-specific `webServer` (`1.66.0`).

## Phase 6 — Reporting, Video & Debugging
- Verified `failures` reporter & `onlyFailures: true` (`1.65.0`): `results.json` stripped the clean passing test and retained only the flaky test (`"status":"flaky"`). Keep HTML `outputFolder` outside `test-results/` to avoid artifact loss warning.
- Verified custom-FPS VP9 `.webm` + CSS `showActions.style` + `showChapter()` (`1.64.0`), Chromium built-in AV1 `.mp4` screencast without FFmpeg (`1.66.0`), and real-time `onFrame` with presentation `timestamp`.
- Verified `snapshots: { dom, aria, screen }` + `test.step(..., { subtitle, params })` (`1.63.0`).
- Cool discovery: on flat dark-mode UI pages, **lossless WebP (`23.5 KB`) beat lossy WebP q40 (`28.5 KB`)**! That's why Playwright defaults golden snapshots to lossless WebP.

## Phase 7 — API, Connections & Breaking Changes
- Verified `APIRequestContext.addCookies/cookies/clearCookies` (`1.64.0`), strict RFC 6265 matching (`1.65.0`), and default path without trailing slash (`/api`, not `/api/` — `1.66.0`).
- Verified `1.65.0` query `params` append, `application/json; charset=UTF-8` string encoding vs `Buffer`, non-inert actionability waiting, and `1.66.0` async `locator.waitForFunction()` predicate awaiting.
- **Gotcha caught live:** `launchServer({ allowedHosts })` matches the `Host` header **EXACTLY including port** (e.g., `127.0.0.1:53192`), otherwise clients receive `403 Forbidden`!
