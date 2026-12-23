# Old vs New — Playwright Comparison Notes

Populated incrementally during Phases 3–8.

| Topic | Traditional Approach | New Approach (Version) | When to Prefer New |
|---|---|---|---|
| Scoping locators | `parent.locator(child)` / `td:nth-child(3)` | `child.within(parent)` / `cell.nth(2).within(rows)` (`1.64.0`) | Reusing generic child locators & per-row table column selection |
| Ephemeral AI refs | Brittle CSS/XPath from DOM dumps | `page.getByRef(ref)` (`1.64.0`) + `.normalize()` (`1.59.0`) | Interactive/AI workflows; normalize before committing to prod suites |
| Visibility filtering | CSS `:visible` / `.filter({ visible: true })` | `locateOnlyVisible: true` (`1.66.0`) / `.visible()` (`1.63.0`) | Duplicate hidden responsive DOM; keep default `false` when asserting hidden nodes |
| Custom element labels | `page.locator('#host input')` shadow CSS | `page.getByLabel('...')` (`1.66.0`) | Form-associated custom elements (`formAssociated = true` + `ElementInternals`) |
| Shadow DOM inspection | `page.content()` (misses shadow roots) | `page.content({ includeShadow: true })` (`1.64.0`) | Debugging/exporting declarative Shadow DOM snapshots |
| Cross-frame targeting | `page.frameLocator('iframe.sel')` | `page.frameLocator()` (`1.63.0`) | Single-match element in unknown iframe; throws if multiple frames match |
| Background tabs | `context.newPage()` (steals focus) | `context.newPage({ background: true })` (`1.66.0`) | Secondary admin/polling tabs while preserving active focus |
| Retries | Uniform `retries: 2` | Conditional rules (`1.66.0`) + `retryStrategy: 'deferred'` (`1.66.0`) | To be completed in Phase 5 |
| Failure reporting | Full HTML/list output | `['failures']` + `onlyFailures: true` (`1.65.0`) | To be completed in Phase 6 |
| Video recording | `recordVideo` VP8 / context-wide | `page.screencast` VP9/AV1 MP4 + custom `fps` (`1.59`–`1.66`) | To be completed in Phase 6 |
| API cookies | Manual `Cookie` header | `request.addCookies/cookies/clearCookies` (`1.64`–`1.66`) | To be completed in Phase 7 |
