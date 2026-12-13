# RescueAI Screenshots Guide

Automated Chrome DevTools screenshot capture was unavailable in the build environment because Chrome remote debugging (`DevToolsActivePort`) was not enabled. No placeholder or synthetic screenshots have been created.

Use the steps below to capture real, lightweight PNG/WebP screenshots locally with synthetic emergency data (and **without** exposing any API keys or personal details).

## 1. Start the Application

```bash
npm run dev
```

Open `http://localhost:5173/` in Chrome.

## 2. Capture List

| Filename | Viewport | Route / Action | Suggested Synthetic Scenario |
| :--- | :--- | :--- | :--- |
| `landing-page.png` | `1280x800` | `/` | Wait for **Backend connected** status badge in the system status card. |
| `analysis-dashboard.png` | `1280x800` | `/analyze` | Click **Road Accident** preset (or enter synthetic text + attach a non-sensitive test photo). |
| `gemini-results.png` | `1280x800` | `/analyze` | Click **Analyze Emergency**, wait for real Gemini output, and check 1–2 checklist items. |
| `verified-resources.png` | `1280x800` | `/resources` | Enter `NH-48 Highway` in location and filter or show `112` & `1033` cards + Maps card. |
| `smart-report.png` | `1280x800` | `/reports` (or Export section) | Toggle **Redact sensitive details before export/share** and show report preview + export buttons. |
| `mobile-responsive.png` | `390x844` | `/analyze` | Open Chrome DevTools Device Toolbar (`390x844`), showing the mobile `112` quick-dial bar and form. |

## 3. Optimize File Size

Keep each screenshot crisp and lightweight (target `< 250 KB` per image) so the repository stays well below `10 MB`:
- On macOS, export or resize to `1280px` width in Preview (`Tools > Adjust Size`) or compress with `pngquant` / Squoosh.
- Save directly into `docs/screenshots/<filename>` and embed them in `README.md`.
