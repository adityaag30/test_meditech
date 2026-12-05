# Video QA: General Equivalency Mappings (GEMs) (`/test/general-equivalency-mappings`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/general-equivalency-mappings (8 screenshots, 7 states — all one "GEMs Grouper Versions" modal)
- Clone: http://localhost:3000/test/general-equivalency-mappings · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in off-screen iframes)
- Result: ✅ 19 Match · ❌ 4 Mismatch · ⚠️ 3 Partial · 🚫 1 Missing in clone · ➕ 0 Extra · ⏭️ 1 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "General Equivalency Mappings (GEMs) (EF2 TEST - TEST) HIM Dept: SEFHIM" + tiles | present | present | ✅ |
| 2 | UI | Centred file-type box: "View GEMs" / "GEMs Report" heading, "Select File Type", 4 radios | present | present | ✅ |
| 3 | UI | View: From/To Grouper Version block | block x≈310–1340 (≈16–78% of main), fields span ≈500→1330 with the From field focused green + arrow on load | block spans ≈9–91% of main; From/To fields short (≈13% wide, ≈90 px), grey, not focused | ❌ |
| 4 | UI | View: ICD-9 Dx Code / Name block with full-width grey fields | Code field full width | Code field short (≈65 px), Name full width; block wider than video | ⚠️ |
| 5 | UI | Report: "* From Grouper Version" (green focused) / To Grouper Version | ≈540–1240 block, From field green | block present; From field grey, not focused | ⚠️ |
| 6 | UI | Report: Include / Active / Include Override radio boxes | All / Yes / No selected | same | ✅ |
| 7 | UI | Report: code list box (≈32% wide, 5 rows + scrollbar) with From/Thru Mnemonic inside the same panel | as described | list ≈24% wide, no rows/scrollbar, extra "Select codes" header button; From/Thru in a separate panel | ❌ |
| 8 | UI | Right column View / Report / GEMs Overrides on one line each, GEMs Overrides enabled | enabled, single line | "GEMs Overrides" dimmed/disabled and wraps to two lines (40 px tall at every width ≥1024) | ❌ |
| 9 | UI | Footer: Change Code (faint) left, Cancel (View) / OK (Report) right | present | present | ✅ |
| 10 | UI | GEMs Grouper Versions modal: dark title + red ×, "No matches found", dim Prior/Next, Cancel — no search field, no right column | as described | generic lookup with Search field, a "42 / Version 42 / 10/01/24 / 43" result row, Cancel + OK | ❌ |
| 11 | UI | GEMs Override form (right column item) | shown at 00:20:38 | not available (button disabled; recorded in docs/domain/KNOWN_GAPS.md) | 🚫 |
| 12 | Typography | Verdana loaded; no off-family controls | Verdana | 24/24 nodes; fonts.check true; 0 off-family | ✅ |
| 13 | Typography | Title 17 px bold name + SEFHIM | bold | 17px 700 / 400 | ✅ |
| 14 | Typography | File-type heading bold | bold | 16px 700 | ✅ |
| 15 | Typography | Labels / radios 16 px 400 | 16 | 16px 400 lh 20 | ✅ |
| 16 | Responsive | 1920 | no h-scroll | sw 1920, 0 clipped | ✅ |
| 17 | Responsive | 1440 | no h-scroll | sw 1440, 0 clipped | ✅ |
| 18 | Responsive | 1280 | no h-scroll | sw 1280, 0 clipped | ✅ |
| 19 | Responsive | 1024 | no h-scroll | sw 1024, 0 clipped | ✅ |
| 20 | Responsive | 768 | no h-scroll; panel → menu | sw 768, 0 clipped (panel items moved to menu) | ✅ |
| 21 | Responsive | 390 | no h-scroll | sw 390, 0 clipped | ✅ |
| 22 | Text | All spec strings | present | all present | ✅ |
| 23 | Function | File type radio → labels switch (ICD-9 Dx ↔ ICD-10 Dx) | switch | switch to "ICD-10 Dx Code / Name" | ✅ |
| 24 | Function | From Grouper Version → GEMs Grouper Versions modal; Cancel closes | opens / closes | opens / closes | ⚠️ (content differs, see #10) |
| 25 | Function | Report → GEMs Report form, footer OK | switches | switches, OK at right | ✅ |
| 26 | Function | GEMs Overrides → override form | opens | disabled | (see #11) |
| 27 | Function | Cancel / Close | page changed (to another browser tab) | Close `/test` | ✅ |
| 28 | A11y / Console | Controls named; no errors | — | 0 unnamed; no errors | ✅ |
| 29 | Data | Report run | not observed | not exercised | ⏭️ |

## Top mismatches
1. View-mode From/To Grouper Version fields are ~90 px wide and unfocused; the recording shows ~830 px fields with From focused green — GEMs page component under `frontend/app/test/general-equivalency-mappings/` (or its screen component).
2. GEMs Grouper Versions modal should be the plain variant (no Search, no mode column, Cancel only) and showed "No matches found" — modal config / grouper-version mapping seed.
3. "GEMs Overrides" right-column item is disabled and wraps onto two lines; the recording shows it enabled on one line and opening the GEMs Override form (gap already listed in `docs/domain/KNOWN_GAPS.md`).
4. Report code list box: narrower, no rows/scrollbar, extra "Select codes" button; From/Thru Mnemonic should sit inside the same panel.

## Not verified
- Exact geometry in a real 1920 window; report run.
