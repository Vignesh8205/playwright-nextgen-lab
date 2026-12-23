# Phase 3 — Browser Capabilities Guide

Run independently:
```bash
npx playwright test features/browser
```

## 1. Background Page Opening (`1.66.0`, `2026-12-10`)
- **What:** `context.newPage({ background: true })` opens a page without selecting it or bringing it to the front.
- **Why:** Helpful when pre-loading dashboards, secondary verification tabs, or admin views without disturbing focus-sensitive foreground workflows.
- **Traditional vs New:** `await context.newPage()` (always focuses new tab) → `await context.newPage({ background: true })`.
- **Real-world QA:** Checking live notifications/admin consoles while keeping a primary checkout tab focused.
- **Limitations:** Headless mode does not render a real window focus ring; test visual focus differences in `--headed` mode.
- **Exercise:** Run `npx playwright test features/browser/background-page.spec.ts --headed` and watch which tab stays active.

## 2. Browser Profile & CDP Connections (`1.66.0`, `2026-12-10`)
- **What:** `chromium.connectOverCDP()` now supports `extension://chrome`, `extension://chrome/Profile 1`, `remote-debugging://msedge`, and `?userDataDir=...` alongside traditional HTTP/WS CDP URLs (`isLocal`, `noDefaults`, `artifactsDir`).
- **Why:** Lets engineers attach to an authenticated browser profile without exporting cookies or fighting SSO/MFA.
- **Traditional vs New:** Launching Chrome manually with `--remote-debugging-port` and looking up WS URLs → `connectOverCDP('extension://chrome')` or `remote-debugging://...`.
- **Limitations:** `extension://` requires the **Playwright Chrome Extension** and interactive manual tab selection — **not suitable for unattended CI**. Use dedicated service/test accounts and `storageState` in CI.
- **Exercise:** Run `features/browser/profile-connections.spec.ts` locally, then try inspecting `attached.contexts()` and `noDefaults: false` vs `true`.
