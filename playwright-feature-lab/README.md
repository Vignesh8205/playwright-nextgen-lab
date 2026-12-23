# Playwright Latest Features — Hands-on Learning Lab

Standalone Node.js + npm + TypeScript + Playwright Test (`1.66.1`) learning lab for exploring, comparing, and practicing modern Playwright features.

> Bun is intentionally excluded from this lab. Runtime target: Node.js 22+ (`v22.19.0` verified).

## Project Structure

```text
playwright-feature-lab/
  demo-app/          # Local Node.js HTTP server + controlled HTML/JS/API app
  features/
    locators/        # Phase 3: within, getByRef, locateOnlyVisible, custom element labels, shadow DOM
    browser/         # Phase 3/7: background pages, CDP/profile connections
    ai-agent/        # Phase 4: WebMCP, AI-mode ARIA snapshots, MCP & CLI tooling
    test-runner/     # Phase 5: conditional retries, deferred retries, locks, shuffle, project webServer
    reporting/       # Phase 6: failures reporter, onlyFailures, JUnit/HTML options
    debugging/       # Phase 6: custom FPS video, action visualization, AV1 MP4, Trace Viewer, WebP
    api/             # Phase 7: APIRequestContext cookies (RFC 6265), timing, breaking changes
  tests/             # Demo app smoke tests & integration checks
  pages/             # Strict TypeScript Page Objects (useDefineForClassFields-safe)
  fixtures/          # Reusable Playwright fixtures
  utils/             # Shared helpers
  test-data/         # Typed seed data
  docs/
    feature-catalog.md
    old-vs-new.md
    breaking-changes.md
    learning-notes.md
  playwright.config.ts
  package.json
  tsconfig.json
```

## Quick Commands

```bash
npm install
npx playwright install chromium
npm run typecheck
npm run test:smoke
npm run demo:start
npm run report
```

## Phases

1. **Phase 1 (Done):** Research & feature catalog (`docs/feature-catalog.md`)
2. **Phase 2 (Done):** Project setup, TypeScript config, demo application, POM/fixtures, smoke tests
3. **Phase 3:** Locator & browser capabilities
4. **Phase 4:** AI & agent-related capabilities
5. **Phase 5:** Test runner improvements
6. **Phase 6:** Reporting, video & debugging
7. **Phase 7:** API & browser improvements + breaking change verifications
8. **Phase 8:** Final comparison & production SDET recommendations
