# Phase 3 — Locator Capabilities Guide

Run independently:
```bash
npx playwright test features/locators
```

## 1. `locator.within()` (`1.64.0`, `2026-10-07`)
- **What:** Combines two existing locators in natural reading order: `child.within(parent)`.
- **Why:** Reuses generic locators (like a shared `saveButton`) and applies `.nth()` / `.first()` **inside each parent independently** (great for table columns).
- **Traditional vs New:** `billingCard.getByRole('button', { name: 'Save' })` → `saveButton.within(billingCard)`; `rows.locator('td:nth-child(3)')` → `page.getByRole('cell').nth(2).within(rows)`.
- **Real-world QA:** Table column assertions, reusable POM controls scoped to active modals/cards.
- **Limitations:** Cross-browser stable. Keep chaining when parent-first reads clearer for a single control.
- **Exercise:** Add a test asserting the **second** column (`Topic`) of `#matrix-table` using `.within()`.

## 2. `page.getByRef()` (`1.64.0`, `2026-10-07`) + `locator.normalize()` (`1.59.0`)
- **What:** Locates elements using ephemeral `[ref=e...]` tags emitted by `page.ariaSnapshot({ mode: 'ai' })`, then converts them to durable role/label locators via `.normalize()`.
- **Why:** Bridges AI/agent snapshots and deterministic Playwright automation.
- **Traditional vs New:** Parsing DOM or writing brittle CSS from screenshots → `page.getByRef(ref)` → `await refLocator.normalize()`.
- **Real-world QA:** AI-assisted test repair and self-healing diagnostics; **never commit raw `e2` refs** in production regression suites.
- **Limitations:** Refs are session/snapshot-specific and can change after re-renders.
- **Exercise:** Print `normalized.toString()` in `get-by-ref.spec.ts` and reuse that durable locator directly in a new test.

## 3. `locateOnlyVisible` (`1.66.0`, `2026-12-10`) & `locator.visible()` (`1.63.0`)
- **What:** `test.use({ locateOnlyVisible: true })` (or context option) makes all locators — including `.first()`, `.last()`, `.nth()` — match only visible elements. `.visible()` replaces `:visible`.
- **Why:** Eliminates strict-mode failures and hacks caused by hidden responsive duplicates (mobile/desktop menus, cached panels).
- **Traditional vs New:** `locator('button:visible')` / `.filter({ visible: true })` → `locator.visible()` or `test.use({ locateOnlyVisible: true })`.
- **Real-world QA:** Design systems with duplicate hidden DOM; explicit `.filter({ visible: false })` still overrides it.
- **Limitations:** Defaults to `false` — avoid turning it on globally if you assert hidden elements (`toBeHidden()` / `toHaveCount()` including hidden nodes).
- **Exercise:** Turn on `locateOnlyVisible: true` for a test on `/products` and verify what happens when checking a hidden element without `filter({ visible: false })`.

## 4. Form-Associated Custom Element Labels (`1.66.0`, `2026-12-10`)
- **What:** `getByLabel()` now resolves labels associated with form-associated custom elements (`static formAssociated = true` + `attachInternals()`).
- **Why:** Web Component libraries (Lit, Shoelace, FAST, enterprise design systems) previously forced brittle shadow-CSS selectors.
- **Traditional vs New:** `page.locator('#api-env-code input')` → `page.getByLabel('Environment code')`.
- **Limitations:** The custom element must properly implement `static formAssociated = true` and `ElementInternals`.
- **Exercise:** Add a second `<lab-text-field>` wrapped inside a `<label>` (implicit association) on `lab-controls.html` and test `getByLabel()`.

## 5. Shadow DOM & Cross-Frame (`1.63.0`–`1.65.0`)
- **What:** Auto-piercing (existing) + `page.content({ includeShadow: true })` (`1.64.0`) + unassigned slot text excluded from ARIA (`1.65.0` breaking) + selectorless `page.frameLocator()` (`1.63.0`) + hidden iframe elements treated as hidden (`1.64.0` breaking).
- **Why:** Accurate accessibility trees, declarative HTML snapshots for debugging, and fewer fragile iframe selectors.
- **Limitations:** `includeShadow` serializes **open** shadow roots only. Selectorless `frameLocator()` throws if matches exist in multiple frames.
- **Exercise:** Inspect the difference between `page.content()` and `page.content({ includeShadow: true })` on `#shadow-panel` using a test assertion.
