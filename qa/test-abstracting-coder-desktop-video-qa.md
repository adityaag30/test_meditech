# Video QA: Abstracting Coder Desktop – Home worklists (`/test/abstracting-coder-desktop`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/saturday-aug-1-2026 (2 screenshots, 0 states)
- Clone: http://localhost:3000/test/abstracting-coder-desktop · 2026-12-06 · Viewport 1920×990 (same-origin iframe at 1920 CSS px)
- Result: ✅ 20 Match · ❌ 1 Mismatch · ⚠️ 2 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 2 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Section order | title bar, green date banner, worklist grid, right green function panel, bottom bar | same | ✅ |
| 2 | UI | Date banner | #307e44, date centred | #3c8048, centred | ✅ |
| 3 | UI | Grid placement | inset table ~x 220–1635 of the app, 3 columns List / Last Accessed/Saved / Status | table x 100–1621, 3 columns in the same proportions | ✅ |
| 4 | UI | Header row | blue #859ec2–#97acc9, collapse-all / expand-all toggles at left | blue header, Collapse all / Expand all toggles | ✅ |
| 5 | UI | Group rows | blue #7a98b8–#829abe, minus box, bold | rgb(143,167,200), minus box, bold | ✅ |
| 6 | UI | Child rows | light grey #b2b5ba–#c3c6cb | rgb(195,198,203) | ✅ |
| 7 | UI | Selected row | General Worklists, bright green in Last Accessed / Status cells | rgb(112,193,101) in those cells | ✅ |
| 8 | UI | Table vertical scrollbar | grid has its own scrollbar (▲/▼ at right) | no scrollbar column (rows fit) | ⚠️ |
| 9 | UI | Function panel: Home selected bar | Home on light bar | Home on light bar, `aria-current` link | ✅ |
| 10 | UI | Function panel enabled/disabled items | enabled: Home, **Workload**, Single Mode, Reports, **Forms Management**, **Preferences**; rest faded | enabled: Home, Single Mode, Reports only; Workload, Forms Management and Preferences rendered disabled | ❌ |
| 11 | Typography | Family | Verdana | Verdana (loaded) | ✅ |
| 12 | Typography | Title | 17 px bold / regular "(EF2 TEST - TEST)" | 17 px 700 + regular suffix, 256 px bold part | ✅ |
| 13 | Typography | Date banner | ≈17 px bold, #001900 | 17 px 700 rgb(0,25,0) | ✅ |
| 14 | Typography | Grid header | 16 px, dark blue #212f47 | 16 px 400 rgb(33,47,71) | ✅ |
| 15 | Typography | Group rows | bold dark | 16 px 700 rgb(26,36,51) | ✅ |
| 16 | Typography | Child rows | ≈16 px regular #44444a | 16 px 400 rgb(68,68,74), pitch ≈ 21 px | ✅ |
| 17 | Typography | Panel items | 16 px, enabled #2e3c23, disabled faded | 16 px; enabled rgb(34,51,29), disabled rgb(155,180,142) | ✅ |
| 18 | Text | Banner date | "Saturday Aug 1, 2026" (recording day) | current date, same "Weekday Mon D, YYYY" format | ✅ |
| 19 | Text | Worklist rows | 3 groups, 9 + 2 child rows, labels as spec | identical labels and order | ✅ |
| 20 | Text | Panel labels | … "Formms" (OCR) … | "Forms" (OCR misread fixed per screenshot) | ✅ |
| 21 | Function | Group collapse toggle | not observed (minus boxes visible) | "Collapse Daily Worklists" hides its rows, `aria-expanded` synced | ✅ |
| 22 | Function | Return To / Close | → Main Menu | Return To link /test (flows QA) | ✅ |
| 23 | Function | Opening a worklist row / Summary → hcpcs-cpt | trigger not confirmed in the video | not exercised | ⏭️ |
| 24 | Responsive | 1440 / 1280 / 1024 / 768 / 390 | — | no horizontal scroll at any width | ✅ |
| 25 | A11y | Toggles named | — | "Collapse all", "Expand all", "Collapse <group>" | ✅ |
| 26 | Console | Errors | — | none | ✅ |
| 27 | Data | Writes | — | none observed on this view | ⏭️ |

## Top mismatches
1. Function panel: Workload, Forms Management and Preferences are enabled (dark text) in the video but disabled in the clone. File: `frontend/components/CoderDesktop/functionMenu.ts`.
2. Worklist grid lacks the right-hand scrollbar column shown in the video (cosmetic). CoderDesktop worklist grid component.

## Not verified
- What opening a worklist row does (not observed in the video).
- Chrome window not resized (shared); widths checked in a same-origin iframe.
