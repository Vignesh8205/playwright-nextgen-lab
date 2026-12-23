# Phase 4 — AI & Agent Capabilities Guide

Run independently:
```bash
npx playwright test features/ai-agent
```

## 1. WebMCP Integration (`1.64.0`, `2026-10-07` — Flag-gated)
- **What:** `page.webmcp.tools()` and `page.webmcp.callTool(name, input)` (plus `frame.webmcp`) expose tools registered by a web page via `navigator.modelContext`.
- **Why:** Lets QA verify AI-agent tool contracts directly without brittle prompt wrappers or manual UI scripts.
- **Traditional vs New:** Clicking through UI forms to verify agent-callable workflows → calling registered WebMCP tools directly and asserting structured output.
- **Limitations:** Underlying browser API is **experimental**. Requires Chromium `--enable-features=WebMCP` (Firefox uses `dom.modelcontext.enabled` + `dom.modelcontext.testing.enabled`; WebKit unsupported). Treat returned tool schemas/results as untrusted input.
- **Exercise:** Add a third WebMCP tool `get_product_by_id` to `demo-app/public/webmcp.html` and assert its output in `webmcp.spec.ts`.

## 2. AI-Mode ARIA Snapshots (`1.59.0` → `1.66.0`)
- **What:** `page.ariaSnapshot({ mode: 'ai', depth, boxes })` emits compact accessibility trees with `[ref=e...]` and `[box=x,y,w,h]`. `page.ariaSnapshotJSON()` (`1.63.0`) returns structured JSON instead of YAML.
- **1.66.0 breaking changes verified:** `[required]` emitted on required inputs, `<option label>` used as accessible name, links shortened relative to `document.baseURI`, and iframe `/baseURI` included.
- **Traditional vs New:** Sending full HTML/DOM dumps (huge token cost, noise) or raw screenshots only → structured ARIA YAML/JSON snapshots.
- **Exercise:** Compare byte length of `await page.content()` vs `await page.ariaSnapshot({ mode: 'ai' })` on `/products`.

## 3. Playwright MCP Integration (`1.62.0` bundled; WebMCP `1.64.0`)
- **What:** Bundled directly inside `@playwright/test` — no separate package install required to start:
  ```bash
  npx playwright mcp
  npx playwright mcp --endpoint=my-session   # attach to browser.bind()
  npx playwright mcp --no-webmcp             # disable webmcp_<tool> exposure
  ```
- **Why:** Gives coding agents (Claude, Copilot, Antigravity, etc.) deterministic browser tools backed by Playwright's accessibility tree.
- **Limitations:** Never expose authenticated production accounts blindly to autonomous agents; treat page content and WebMCP tools as untrusted.
- **Exercise:** Run `npx playwright mcp --help` and note the available flags for video/endpoint/WebMCP control.

## 4. Accessibility-Based Element Identification (`1.49.0` → `1.66.0`)
- **What:** Combines semantic locators (`getByRole({ name, description })` `1.60.0`, `getByLabel` on custom elements `1.66.0`), `toMatchAriaSnapshot()` (`1.49.0` / `PageAssertions` `1.60.0`), and `getByRef()` + `.normalize()`.
- **Why:** Resilient to CSS/layout refactors and aligned with both assistive tech and AI agents.
- **Exercise:** Add an `aria-describedby` note to the `Cancel` button in `dashboard.html` and target it with `getByRole('button', { name: 'Cancel', description: ... })`.

## 5. Agent Interaction & Browser Tooling (`1.59.0` → `1.64.0`)
- **What:** `browser.bind()` / `unbind()` (`1.59.0`), `npx playwright cli` (`1.62.0`), `npx playwright test --debug=cli` (`1.59.0`), `npx playwright trace` (`1.59.0`), and `PLAYWRIGHT_DASHBOARD=1`.
- **Why:** Lets engineers and AI agents inspect live browsers and diagnose failing traces straight from the terminal.
- **Commands to try:**
  ```bash
  npx playwright cli --help
  npx playwright trace --help
  PLAYWRIGHT_DASHBOARD=1 npx playwright test features/ai-agent/agent-browser-tools.spec.ts
  ```
