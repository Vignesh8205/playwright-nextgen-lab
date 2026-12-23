# Phase 7 — API, Connections & Breaking Changes Guide

Run independently:
```bash
npx playwright test features/api features/browser/connection-and-versions.spec.ts
```

## 1. `APIRequestContext` Cookies (`1.64.0`–`1.66.0`)
- **What:** `request.addCookies()`, `request.cookies(url)`, and `request.clearCookies(filter)` mirror `BrowserContext`.
- **Breaking changes:**
  - `1.65.0`: Strict RFC 6265 matching (`Path=/api` no longer matches `/apiv2`).
  - `1.66.0`: Default path drops trailing slash (`/api/login` → `/api`, not `/api/`).
- **Exercise:** Add a cookie with explicit `path: '/api/'` vs omitted `path` and inspect `cookies()`.

## 2. API Enhancements & Breaking Changes (`1.61.0`–`1.66.0`)
- Typed `request.get<T>()` (`1.63.0`), `response.timing()` (`1.62.0`), `response.serverAddr()` (`1.61.0`).
- `1.65.0`: `params` appends to existing URL query params; `application/json*` JSON-encodes malformed strings (use `Buffer.from()` for raw bytes).
- `1.66.0`: `locator.waitForFunction()` awaits returned promises.
- `1.65.0`: Actions automatically wait for elements to be **not inert**.

## 3. Browser Connections & Runtime (`1.65.0`–`1.66.1`)
- `launchServer({ allowedHosts })` (`1.66.0`) restricts accepted `Host` headers (great behind reverse proxies).
- `connect({ launchOptions })` (`1.66.0`) forwards allowed launch options to a remote server.
- Bundled Chromium in `1.66.1` is **`161.0.8219.4`**; Node.js 22+ required (`1.65.0` dropped Node 20 testing).
