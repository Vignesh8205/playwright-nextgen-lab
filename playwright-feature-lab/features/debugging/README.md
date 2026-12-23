# Phase 6 — Video, Screencast & Debugging Guide

Run independently:
```bash
npx playwright test features/debugging
```

## 1. Custom FPS VP9 Video (`1.64.0`, `2026-10-07`)
- **What:** `fps` added to `video`, `recordVideo`, and `screencast.start()`. Codec switched from VP8 → **VP9**.
- **Compatibility:** Chromium supports high FPS (e.g., 60); Firefox & WebKit currently cap at 25 fps.

## 2. Improved Action Visualization (`1.59.0` → `1.64.0`)
- **What:** `showActions({ style: { point, highlight, title } })` replaces deprecated `fontSize`. Persistent eased cursor survives navigations. Supports `showChapter()` and `showOverlay()` for agentic video receipts.

## 3. AV1 MP4 Screencast (`1.66.0`, `2026-12-10`)
- **What:** `page.screencast.start({ path: 'video.mp4' })` encodes AV1 MP4 using Chromium's built-in encoder (no external FFmpeg).
- **Limitations:** Chromium-only; `quality` option does not apply to MP4. Use `.webm` for cross-browser VP9.

## 4. Trace Viewer & Screenshot Improvements (`1.58.0` → `1.66.0`)
- **Trace snapshots (`1.63.0`):** `snapshots: { dom: true, aria: true, screen: true }` unlocks **Display Aria** mode (hover ARIA node → highlight on screenshot).
- **Step metadata (`1.63.0`):** `test.step(name, fn, { subtitle, params })` renders cleanly in Trace Viewer & HTML report.
- **WebP screenshots (`1.62.0` / `1.64.0`):** Golden snapshots support `.webp` lossless; standalone captures support lossy `quality`. Config: `expect: { toHaveScreenshot: { type: 'webp' } }`.
- **Blink mode (`1.66.0`):** HTML report & Trace Viewer alternate between expected and actual images on screenshot diffs.
- **Exercise:** Open the generated trace with `npx playwright show-trace <path-to-aria-trace.zip>` and toggle **Display Aria** mode! Also try `npx playwright trace open <path-to-aria-trace.zip>`.
