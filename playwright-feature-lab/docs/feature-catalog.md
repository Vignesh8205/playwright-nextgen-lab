# Phase 1: Playwright Latest Features — Research & Feature Catalog

> **Primary sources verified** (no APIs invented; no pre-release APIs treated as stable):
> - Official Playwright release notes: [`playwright.dev/docs/release-notes`](https://playwright.dev/docs/release-notes) (verified verbatim from `microsoft/playwright` branch `release-1.66`, file `docs/src/release-notes-js.md`)
> - npm registry metadata (`@playwright/test` dist-tags & publish timestamps)
> - GitHub Releases (`microsoft/playwright`, including `v1.66.1` patch notes)

---

## 1. Latest Stable Release Snapshot

| Field | Value |
|---|---|
| **Latest stable `@playwright/test`** | **`1.66.1`** |
| **npm publish date (`1.66.1`)** | `2026-12-17` (GitHub release `v1.66.1`: `2026-12-18`) |
| **Latest minor (`1.66.0`)** | `2026-12-10` |
| **Pre-release excluded (`next` tag)** | `1.67.0-alpha-2026-12-23` *(excluded — not stable)* |
| **Local Node.js / npm** | Node `v22.19.0` / npm `10.9.3` *(compatible with Playwright 1.65+ requirement of Node 22, 24, or 26)* |
| **Bundled browsers (`1.66.1`)** | Chromium `161.0.8219.4`, Firefox `162.0.1`, WebKit `27.2` |
| **Tested stable channels (`1.66.0`)** | Google Chrome `159`, Microsoft Edge `159` |
| **Explicitly out of scope** | Bun runtime execution (`1.65.0`) — excluded per lab instructions |

### Recent Stable Release Timeline

| Version | Release Date (npm) | Theme |
|---|---|---|
| `1.66.1` | `2026-12-17` | Browser rolls (Chromium 161, Firefox 162.0.1, WebKit 27.2), macOS WebKit locale fix, Docker Node LTS roll |
| `1.66.0` | `2026-12-10` | Conditional retries, `'deferred'` retryStrategy, project `webServer`, `locateOnlyVisible`, `connectOverCDP` `extension://` / `remote-debugging://`, AV1 MP4 screencast, background pages, custom element `getByLabel`, Blink mode |
| `1.65.0` | `2026-11-05` | `failures` reporter, `onlyFailures`, `-exclusive-` lock, single-arg `test.skip('reason')`, Node 20 dropped, `useDefineForClassFields`, inert actionability, RFC 6265 cookie matching *(plus Bun support — out of scope)* |
| `1.64.0` | `2026-10-07` | `locator.within()`, `page.getByRef()`, WebMCP (`page.webmcp`/`frame.webmcp`), custom FPS & CSS `showActions.style`, VP9 video, `--shuffle`, `TestProject.default`, `includeShadow`, `APIRequestContext` cookie methods |
| `1.63.0` | `2026-09-04` | Named test locks, selectorless `frameLocator()`, `locator.visible()`, `test.step` `subtitle`/`params`, trace DOM/ARIA/screen snapshots + Display Aria, `ariaSnapshotJSON`, `perfetto` reporter, `--add-reporter` |
| `1.62.0` | `2026-07-24` | Bundled `npx playwright mcp` & `cli`, `AbortSignal` support, WebP screenshots, `Reporter.preprocess()`, `retryStrategy: 'isolated'`, `locator.waitForFunction()`, stories-based CT |
| `1.61.0` | `2026-06-15` | WebAuthn `Credentials` virtual authenticator, `page.localStorage`/`sessionStorage`, new video modes, `expect.soft.poll()`, `APIResponse.securityDetails`/`serverAddr` |
| `1.60.0` | `2026-05-11` | `tracing.startHar()`/`stopHar()`, `locator.drop()`, `PageAssertions.toMatchAriaSnapshot`, ARIA `boxes`, `test.abort()`, `getByRole({ description })`, `connectOverCDP({ noDefaults })` |
| `1.59.0` | `2026-04-01` | `page.screencast` API, `browser.bind()`/`unbind()`, `--debug=cli`, `npx playwright trace`, `await using` disposables, `page.ariaSnapshot()` (`depth`/`mode`), `locator.normalize()`, `page.pickLocator()`, `retain-on-failure-and-retries` |
| `1.58.0` | `2026-01-23` | Timeline in Speedboard, Trace Viewer/UI system theme & code search, `connectOverCDP({ isLocal })`, removed `_react`/`_vue`/`:light` |

---

## 2. Classification Legend

To keep genuinely new capabilities distinct from older ones and experimental browser specs:

- **NEW** — Brand-new API or option introduced in Playwright `1.62`–`1.66` (stable in Playwright).
- **IMPROVEMENT** — Significant enhancement in `1.59`–`1.66` to an existing capability.
- **EXISTING** — Older stable capability (`≤ 1.58` or core Playwright) included for context/comparison.
- **FLAG-GATED** — Stable Playwright API wrapping an **experimental browser standard** (requires browser flag / extension).

---

## 3. Complete Feature Catalog (Mapped to Requested Lab Topics)

### A. Locator & Browser Capabilities (Phase 3)

| Feature | Classification | Introduced / Changed | Release Date | Key API / Flag | Lab Notes & Caveats |
|---|---|---|---|---|---|
| `locator.within()` | **NEW** | `1.64.0` | `2026-10-07` | `child.within(parent)` | Reverses chaining order; relative locators (`.nth()`, `.first()`) resolve per parent (great for table columns). |
| `page.getByRef()` | **NEW** | `1.64.0` | `2026-10-07` | `page.getByRef('e2')` | Targets ARIA refs emitted by `ariaSnapshot({ mode: 'ai' })`. Refs are ephemeral — pair with `.normalize()` (`1.59.0`) for durable tests. |
| `locateOnlyVisible` | **NEW** | `1.66.0` | `2026-12-10` | `test.use({ locateOnlyVisible: true })`, `newContext`, `launchPersistentContext` | Default `false`. Makes `first()`/`last()`/`nth()` pick among visible elements only; explicit visibility filters override it. |
| Background page opening | **NEW** | `1.66.0` | `2026-12-10` | `context.newPage({ background: true })` | Opens a page without selecting it or bringing it to the front. |
| Browser profile connections | **NEW (FLAG-GATED / INTERACTIVE)** | `1.66.0` | `2026-12-10` | `chromium.connectOverCDP('extension://chrome')`, `'extension://chrome/Profile 1'`, `'remote-debugging://msedge'`, `?userDataDir=...` | `extension://` requires the **Playwright Extension** and interactive tab selection in the browser — cannot run fully unattended in CI. We will demo URL/connection mechanics cleanly and test real CDP attachment via a launched Chromium debugging port. |
| Custom element label support | **IMPROVEMENT** | `1.66.0` | `2026-12-10` | `page/frame/locator.getByLabel()` | Now resolves `<label for="...">` and associated labels on **form-associated custom elements** (`static formAssociated = true` + `ElementInternals`). |
| Shadow DOM improvements | **EXISTING + NEW + BREAKING** | Auto-piercing: existing; `includeShadow`: `1.64.0`; unassigned slot a11y: `1.65.0` | `2026-10-07` / `2026-11-05` | `page.content({ includeShadow: true })`, `frame.content({ includeShadow: true })` | Open shadow root piercing is **existing**. **New in 1.64**: serialize open shadow roots as declarative Shadow DOM (`<template shadowrootmode="open">`). **Breaking in 1.65**: unassigned slot text is excluded from accessible names & ARIA snapshots. |

> **Recommended bonus additions (optional in Phase 3):** `locator.visible()` (`1.63.0`), selectorless `page.frameLocator()` (`1.63.0`), `locator.normalize()` (`1.59.0`), `getByRole({ description })` (`1.60.0`), `locator.drop()` (`1.60.0`).

---

### B. AI & Agent-Related Capabilities (Phase 4)

| Feature | Classification | Introduced / Changed | Release Date | Key API / CLI | Lab Notes & Caveats |
|---|---|---|---|---|---|
| WebMCP integration | **NEW (FLAG-GATED)** | `1.64.0` | `2026-10-07` | `page.webmcp.tools()`, `page.webmcp.callTool(name, args)`, `frame.webmcp`, `--enable-features=WebMCP` | Playwright API is real in `1.64+`, **but** the underlying W3C/browser WebMCP API (`navigator.modelContext`) is experimental and Chromium-only via `--enable-features=WebMCP`. Also exposed in Playwright MCP as `webmcp_<tool>` (opt out with `--no-webmcp`) and `playwright-cli webmcp-list` / `webmcp-call`. |
| AI-mode ARIA snapshots | **IMPROVEMENT** | Base `toMatchAriaSnapshot`: `1.49.0`; `page.ariaSnapshot`, `depth`, `mode`: `1.59.0`; `boxes`: `1.60.0`; `ariaSnapshotJSON`: `1.63.0`; `[required]`, `<option label>`, relative links & `/baseURI`: `1.66.0` | `2024-11-18` → `2026-12-10` | `page.ariaSnapshot({ mode: 'ai', depth, boxes })`, `ariaSnapshotJSON(...)` | `1.66.0` breaking change: AI-mode shortens link URLs relative to `document.baseURI` and adds `/baseURI` on iframe nodes. `toMatchAriaSnapshot` also emits `[required]` and prefers `<option label>`. |
| Playwright MCP integration | **NEW (bundled)** | Bundled `1.62.0`; `browser.bind` `--endpoint` `1.59.0`; WebMCP & video opts `1.64.0` | `2026-04-01` → `2026-10-07` | `npx playwright mcp`, `--endpoint=<session>`, `--no-webmcp` | Now ships inside the core Playwright package (no separate install required for basic usage). |
| Accessibility-based element identification | **EXISTING + IMPROVEMENT** | `getByRole`: existing; `normalize`/`pickLocator`: `1.59.0`; `description`: `1.60.0`; `getByRef`: `1.64.0`; custom element `getByLabel`: `1.66.0` | `2026-04-01` → `2026-12-10` | `getByRole(role, { name, description })`, `getByRef()`, `normalize()`, `pickLocator()` | Clearly contrasts legacy CSS/XPath with accessibility-first identification + AI-ref-to-durable-locator normalization. |
| Agent interaction with browser tools | **NEW** | `browser.bind`/`unbind`, `--debug=cli`, `npx playwright trace`: `1.59.0`; bundled `npx playwright cli`: `1.62.0`; WebMCP CLI: `1.64.0` | `2026-04-01` → `2026-10-07` | `browser.bind(name, opts)`, `npx playwright cli`, `npx playwright test --debug=cli`, `npx playwright trace` | Enables live agent attach, dashboard inspection (`playwright-cli show` / `PLAYWRIGHT_DASHBOARD=1`), and CLI trace debugging without a GUI. |

---

### C. Test Runner Improvements (Phase 5)

| Feature | Classification | Introduced / Changed | Release Date | Key API / Flag | Lab Notes & Caveats |
|---|---|---|---|---|---|
| Conditional retries | **NEW** | `1.66.0` | `2026-12-10` | `retries: [{ count, condition: /regex/ }]` on config, project, or `test.describe.configure` | Largest matching `count` wins; latest failed attempt determines which rules match. |
| Deferred retry strategy | **NEW** | `1.66.0` *(extends `'isolated'` from `1.62.0`)* | `2026-12-10` (`2026-07-24`) | `retryStrategy: 'deferred' \| 'isolated' \| 'immediate'` | `'deferred'` queues retries after unexecuted tests and runs them in parallel up to worker limit (vs `'isolated'`, which runs sequentially in 1 worker). |
| Test locks | **NEW** | Named `lock`: `1.63.0`; `describe.configure({ lock })`: `1.64.0`; `-exclusive-`: `1.65.0`; `testInfo.locks`: `1.66.0` | `2026-09-04` → `2026-12-10` | `{ lock: 'name' }`, `{ lock: '-exclusive-' }`, `testInfo.locks` | Serializes only tests sharing a lock across files, workers, and projects. `testInfo.locks` reports declared/inherited locks (not runtime hold state). |
| Test shuffling | **NEW** | `1.64.0` | `2026-10-07` | `npx playwright test --shuffle [seed]` | Prints seed for deterministic reproduction of flaky order-dependent failures. |
| Project-specific `webServer` | **NEW** | `1.66.0` | `2026-12-10` | `TestProject.webServer`, `FullProject.webServer` | Starts only when that project (or a dependent) is selected. Starts **after** `globalSetup` and stops **before** `globalTeardown` (not accessible inside those hooks). |
| Project-specific configuration | **IMPROVEMENT** | `default: false` & `filteredProjects`: `1.64.0`; `FullProject.workers` & `FullProject.webServer`: `1.66.0` | `2026-10-07` / `2026-12-10` | `TestProject.default`, `FullConfig.filteredProjects`, `FullProject.workers` | Lets heavy/secondary projects stay in config without running on plain `npx playwright test`. Use `--project="*"` for all. |

> **Recommended bonus additions (optional in Phase 5):** Single-arg `test.skip('reason')` / `fixme` / `fail` / `slow` (`1.65.0`), `test.abort()` (`1.60.0`), `AbortSignal` on actions/assertions (`1.62.0`).

---

### D. Reporting & Debugging / Video (Phase 6)

| Feature | Classification | Introduced / Changed | Release Date | Key API / Config | Lab Notes & Caveats |
|---|---|---|---|---|---|
| Failures reporter | **NEW** | `1.65.0` | `2026-11-05` | `reporter: [['failures']]` | Streams failures and successful retries as they happen plus final summary; no progress noise. |
| `onlyFailures` reporting | **NEW** | `1.65.0` | `2026-11-05` | `['html' \| 'json' \| 'junit', { onlyFailures: true }]` | Retains only unexpected failures, flaky tests, and interrupted tests. |
| Custom FPS video recording | **NEW** | `1.64.0` | `2026-10-07` | `video: { mode, size, fps }`, `recordVideo.fps`, `screencast.start({ fps })` | Videos switched from VP8 to **VP9** (smaller files, lower CPU). Firefox/WebKit currently cap at 25 fps; Chromium supports higher (e.g., 60 fps). |
| Improved action visualization | **IMPROVEMENT** | Base `screencast`: `1.59.0`; `cursor`: `1.61.0`; CSS `style` & persistent eased cursor: `1.64.0` | `2026-04-01` → `2026-10-07` | `showActions({ style: { point, highlight, title } })`, `showChapter()`, `showOverlay()` | CSS `style` replaces deprecated `fontSize`. Cursor survives navigations and follows an eased path. |
| MP4 screencast recording | **NEW** | `1.66.0` | `2026-12-10` | `page.screencast.start({ path: 'video.mp4' })` | **Chromium-only** built-in AV1 encoder (no FFmpeg). `quality` option does not apply to MP4. Use `.webm` for cross-browser VP9. |
| Trace Viewer improvements | **IMPROVEMENT** | System theme/search: `1.58.0`; `retain-on-failure-and-retries` & `trace` CLI: `1.59.0`; JSON pretty-print: `1.60.0`; DOM/ARIA/screen snapshots, Display Aria, step `subtitle`/`params`: `1.63.0`; Blink mode: `1.66.0` | `2026-01-23` → `2026-12-10` | `trace: { mode: 'retain-on-failure-and-retries', snapshots: { dom: true, aria: true, screen: true } }` | Display Aria highlights hovered ARIA nodes directly on the screenshot. |
| Screenshot comparison improvements | **IMPROVEMENT** | WebP format: `1.62.0`; default `type: 'webp'` in config & `--update-snapshots=missing` passes: `1.64.0`; Blink mode: `1.66.0` | `2026-07-24` → `2026-12-10` | `expect: { toHaveScreenshot: { type: 'webp' } }`, `page.screenshot({ path: 'x.webp', quality: 50 })` | Lossless WebP for golden snapshots; lossy WebP via `quality` for standalone screenshots. Blink mode alternates expected/actual images. |

> **Recommended bonus additions (optional in Phase 6):** `perfetto` reporter (`1.63.0`), `Reporter.preprocess()` (`1.62.0`), `--add-reporter` (`1.63.0`), JUnit `addFileAttribute` & `fileRoot` (`1.66.0`), HTML `mergeFiles: true` (`1.62.0`).

---

### E. API & Browser Improvements (Phase 7)

| Feature | Classification | Introduced / Changed | Release Date | Key API / Detail | Lab Notes & Caveats |
|---|---|---|---|---|---|
| API request context cookie management | **NEW + BREAKING** | Cookie methods: `1.64.0`; RFC 6265 matching: `1.65.0`; RFC 6265 default path: `1.66.0` | `2026-10-07` → `2026-12-10` | `request.addCookies()`, `request.cookies(url)`, `request.clearCookies(filter)` | Mirrors `BrowserContext` cookie API. Watch RFC 6265 strict matching and default path (`/api` instead of `/api/`). Also note typed `request.get<T>()` (`1.63.0`), `response.timing()` (`1.62.0`), `response.securityDetails()`/`serverAddr()` (`1.61.0`). |
| Browser connection improvements | **IMPROVEMENT** | `isLocal`: `1.58.0`; `browser.bind()`: `1.59.0`; `noDefaults`: `1.60.0`; `artifactsDir`: `1.61.0`; `extension://`/`remote-debugging://`: `1.66.0`; `connect.launchOptions` & `launchServer.allowedHosts`: `1.66.0` | `2026-01-23` → `2026-12-10` | `launchServer({ allowedHosts })`, `connect({ launchOptions })`, `connectOverCDP({ isLocal, noDefaults, artifactsDir })` | Huge improvement for remote grids, reverse proxies, and daily-driver browser attachment. |
| Latest browser & runtime support | **UPDATE** | `1.65.0` / `1.66.0` / `1.66.1` | `2026-11-05` → `2026-12-17` | Chromium `161.0.8219.4`, Firefox `162.0.1`, WebKit `27.2`; Chrome/Edge `159`; Node `22`/`24`/`26`; Chrome on Linux arm64 | Node.js 20 is no longer tested (`1.65.0`). Ubuntu 20.04 (`1.63.0`), Debian 11 (`1.62.0`), macOS 13 (`1.58.0`), macOS 14 (`1.59.0`) dropped. |
| Breaking changes checklist | **BREAKING** | `1.58.0` → `1.66.0` | `2026-01-23` → `2026-12-10` | See Section 4 below | Each breaking change will be documented and regression-tested where practical. |

---

## 4. Consolidated Breaking Changes (`1.58` → `1.66.1`)

Critical items for real-world upgrades and interviews:

1. **`1.66.0` (`2026-12-10`)**
   - `locator.waitForFunction()` awaits returned promises before evaluating truthiness; rejected promises fail immediately.
   - ARIA snapshots emit `[required]` for native `required` / `aria-required="true"`; `<option>`/`<optgroup>` accessible names prefer the `label` attribute.
   - AI-mode ARIA snapshots shorten link URLs relative to `document.baseURI` and include `/baseURI` on iframe nodes.
   - Cookies added with `url` use the RFC 6265 default path **without** a trailing slash (`/api`, not `/api/`).
2. **`1.65.0` (`2026-11-05`)**
   - TypeScript class fields now honor `useDefineForClassFields` (enabled on `ES2022+` / omitted target) — POM field initializers referencing constructor parameter properties now throw `TypeError` unless initialized in the constructor or `useDefineForClassFields: false` is set.
   - Actions (`click`, `check`, `tap`, `fill`, `clear`, `selectOption`) now wait for elements to be **not inert**.
   - Sharded runs fail with `"No tests found"` when zero tests match across all shards (`--pass-with-no-tests` to override).
   - Strict RFC 6265 cookie matching in `cookies(url)` and nameless cookies in `APIRequestContext`.
   - Proxy credentials are no longer sent to target websites (use `httpCredentials`).
   - Unrendered text (unassigned slots, closed `<details>` direct text) excluded from accessible names & ARIA snapshots.
   - `APIRequestContext` `params` (string/`URLSearchParams`) append to existing URL query params instead of replacing them.
   - `APIRequestContext` matches `application/json` case-insensitively with parameters (e.g., `charset=UTF-8`) and JSON-encodes malformed JSON strings (use `Buffer.from(...)` for raw bytes).
   - `.css`/`.less`/`.scss` imports load as empty modules instead of being stripped (files must exist).
   - Node.js 20 no longer tested (use Node 22, 24, or 26).
3. **`1.64.0` (`2026-10-07`)**
   - `screen` property is forwarded from device descriptors (opt out with `screen: undefined`).
   - JSX follows `tsconfig.json` (`jsx`, `jsxFactory`, etc.; defaults to `react/jsx-runtime`).
   - `--update-snapshots=missing` now **passes** when only missing snapshots are created (default mode is now `'default'`).
   - Elements inside hidden iframes (e.g., `visibility: hidden`) are considered hidden.
4. **`1.63.0` (`2026-09-04`)**
   - Experimental `@playwright/experimental-ct-react` / `react17` / `vue` frozen (stories model replaces them).
   - Ubuntu 20.04 dropped.
5. **`1.62.0` (`2026-07-24`)**
   - Clipboard isolated from OS in headless mode; Debian 11 dropped.
6. **`1.60.0` (`2026-05-11`)**
   - Removed deprecated `Locator.ariaRef()`, `exposeBinding` `handle`, `connect`/`connectOverCDP` `logger`, `videosPath`/`videoSize`.
   - Config errors on overriding non-option fixtures or setting `workers <= 0`.
7. **`1.59.0` (`2026-04-01`)**
   - macOS 14 WebKit dropped; `@playwright/experimental-ct-svelte` removed; JUnit distinguishes `<failure>` vs `<error>`.
8. **`1.58.0` (`2026-01-23`)**
   - Removed `_react`, `_vue`, `:light` selector engines and `launch({ devtools })`; macOS 13 WebKit dropped.

---

## 5. Learning Dashboard

| Feature | Version | Status Type | Phase | Implemented | Tested | Understanding |
|---|---|---|---|---|---|---|
| `locator.within()` | `1.64.0` | New | Phase 3 | Yes | Yes | Good |
| `page.getByRef()` | `1.64.0` | New | Phase 3 | Yes | Yes | Good |
| `locateOnlyVisible` | `1.66.0` | New | Phase 3 | Yes | Yes | Good |
| Background page opening | `1.66.0` | New | Phase 3 | Yes | Yes | Good |
| Browser profile connections (`connectOverCDP`) | `1.66.0` | New (Flag/Interactive) | Phase 3 | Yes | Yes | Good |
| Custom element label support (`getByLabel`) | `1.66.0` | Improvement | Phase 3 | Yes | Yes | Good |
| Shadow DOM (`includeShadow`, slots, piercing) | `1.64.0` / `1.65.0` | New / Breaking / Existing | Phase 3 | Yes | Yes | Good |
| WebMCP integration (`page.webmcp`) | `1.64.0` | New (Flag-gated) | Phase 4 | Yes | Yes | Good |
| AI-mode ARIA snapshots (`mode: 'ai'`, JSON, `/baseURI`) | `1.59.0`–`1.66.0` | Improvement | Phase 4 | Yes | Yes | Good |
| Playwright MCP integration (`npx playwright mcp`) | `1.62.0` / `1.64.0` | New | Phase 4 | Yes | Yes | Good |
| Accessibility-based element identification | `1.59.0`–`1.66.0` | Existing + Improvement | Phase 4 | Yes | Yes | Good |
| Agent interaction (`browser.bind`, `cli`, `--debug=cli`, `trace`) | `1.59.0`–`1.64.0` | New | Phase 4 | Yes | Yes | Good |
| Conditional retries | `1.66.0` | New | Phase 5 | Yes | Yes | Good |
| Deferred retry strategy (`'deferred'`) | `1.66.0` | New | Phase 5 | Yes | Yes | Good |
| Test locks (named, `describe`, `-exclusive-`, `testInfo.locks`) | `1.63.0`–`1.66.0` | New | Phase 5 | Yes | Yes | Good |
| Test shuffling (`--shuffle [seed]`) | `1.64.0` | New | Phase 5 | Yes | Yes | Good |
| Project-specific `webServer` | `1.66.0` | New | Phase 5 | Yes | Yes | Good |
| Project-specific config (`default`, `filteredProjects`, `workers`) | `1.64.0`–`1.66.0` | Improvement | Phase 5 | Yes | Yes | Good |
| Failures reporter (`'failures'`) | `1.65.0` | New | Phase 6 | Yes | Yes | Good |
| `onlyFailures` reporting (HTML/JSON/JUnit) | `1.65.0` | New | Phase 6 | Yes | Yes | Good |
| Custom FPS video recording (VP9) | `1.64.0` | New | Phase 6 | Yes | Yes | Good |
| Improved action visualization (`showActions.style`) | `1.59.0`–`1.64.0` | Improvement | Phase 6 | Yes | Yes | Good |
| MP4 screencast recording (AV1, Chromium) | `1.66.0` | New | Phase 6 | Yes | Yes | Good |
| Trace Viewer improvements (Display Aria, Blink, CLI) | `1.58.0`–`1.66.0` | Improvement | Phase 6 | Yes | Yes | Good |
| Screenshot comparison improvements (WebP, Blink, `--update-snapshots=missing`) | `1.62.0`–`1.66.0` | Improvement | Phase 6 | Yes | Yes | Good |
| API request context cookie management (RFC 6265) | `1.64.0`–`1.66.0` | New / Breaking | Phase 7 | Yes | Yes | Good |
| Browser connection improvements (`launchOptions`, `allowedHosts`, etc.) | `1.58.0`–`1.66.0` | Improvement | Phase 7 | Yes | Yes | Good |
| Latest browser support & runtime requirements | `1.66.1` | Update | Phase 7 | Yes | Yes | Good |
| Breaking changes verification (`1.58`–`1.66.1`) | `1.58.0`–`1.66.0` | Breaking | Phase 7 | Yes | Yes | Good |

---

## 6. Phase Roadmap

| Phase | Scope |
|---|---|
| **Phase 1 (Complete)** | Official research, feature classification, breaking changes, learning dashboard |
| **Phase 2 (Next)** | Project scaffold (`playwright-feature-lab/`), TypeScript strict config (respecting `useDefineForClassFields`!), docs copied in, local demo app (login, dashboard, products, search/filters, modals, hidden/visible duplicates, nested components, iframes, Shadow DOM, form-associated custom elements, inert elements, WebMCP sample tools, API endpoints with cookies) |
| **Phase 3** | Locator & browser features |
| **Phase 4** | AI & agent-related features |
| **Phase 5** | Test runner improvements |
| **Phase 6** | Reporting, video & debugging |
| **Phase 7** | API & browser improvements + breaking change demos |
| **Phase 8** | Final `old-vs-new.md` synthesis, production SDET adoption matrix, interview prep notes |
