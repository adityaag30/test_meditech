# Video QA: Dictionary entry history — Activity / CMS System Status (`/test/dictionaries/[dictionary]/[entry]/history`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/activity-cms-system-status (1 screenshot + 3 view frames, 0 states)
- Clone: http://localhost:3000/test/dictionaries/access/DIVEST.COD/history (00:14 entry) and http://localhost:3000/test/dictionaries/field-map-type/Authorization/history (00:20 entry) · 2026-12-06 · Viewport 1512×829 (shared window not resized; widths checked in off-screen iframes)
- Result: ✅ 25 Match · ❌ 0 Mismatch · ⚠️ 5 Partial · 🚫 0 Missing in clone · ➕ 0 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "ABS Access Dictionary (EF2 TEST - TEST)" + tiles | present | present | ✅ |
| 2 | UI | Green entry bar: "DIVEST.COD - Divestiture Coding Access" left, Last Edit stamp right | present | present | ✅ |
| 3 | UI | Last Edit stamp value | "07/14/26 13:53" | "07/14/26 23:23" (UTC stored, rendered in this machine's local zone) | ⚠️ timezone only |
| 4 | UI | Activity / CMS System Status tab pair centred near top | centred | centred | ✅ |
| 5 | UI | Activity: Dictionary History heading, Transaction/Current toggle, Record list (Main selected green + 4 rows) | present | present, same rows | ✅ |
| 6 | UI | History grid columns When, Action, User, Client, Mnemonic, Active, Name, Override DRG Source Location, Allow Access… with h-scroll | present | present; one "new" row | ✅ |
| 7 | UI | History row Client value | "E4GPWQBGC02EFL2" | "MCWQBGC02EFL2" (fictionalised device id) | ⚠️ |
| 8 | UI | CMS tab: queue grid (5 multi-line headers; Main/Mass/Prio/Retr; Main green) + Pending Transactions box to the right | present | present, same values 176198 / 200630 / OM Order Set Dict / S.EDSAHEM01 / .R3.DV3.02 / SP.PIPTZIV100N.X1ED-N24 | ✅ |
| 9 | UI | Pending Transactions text wrapping | 3 lines ("…Dictionary" / "Entry.") | 2 lines (box wider) | ⚠️ |
| 10 | UI | "No Custom Flags Exist" + "Edit Controls From:" bold | present | present | ✅ |
| 11 | UI | Actual Update / Permit Local Entry setting tables | present, same rows | present | ✅ |
| 12 | UI | Record controls grid (CoderWorklistGroups green, …, Defaults) and Field grid (CoderWorklistGroupExpanded green) | ≈660–680 px wide | present, same widths/proportions, same values | ✅ |
| 13 | UI | Right action strip item | "Edit" on light bar (00:14 frames), "View" (00:20 frame) | "View" for both entries | ⚠️ |
| 14 | UI | Footer: greyed centre button + Back at right | present | "View Instance" (disabled) centred + Back | ✅ |
| 15 | UI | Field Map Type "Authorization" entry (00:20): Record list Main/Identifiers; columns …Name, Allow Multiple Maps per Dictionary, Source; row new / Mt,Meditech / Authorization / Y / Standard | present | present, identical | ✅ |
| 16 | Typography | Verdana loaded, no default fonts on controls | Verdana | 89/89 nodes Verdana; fonts.check true; 0 off-family controls | ✅ |
| 17 | Typography | Title 17 px (bold product name); entry bar 17 px bold | ≈17/700 | 17px 700 | ✅ |
| 18 | Typography | Section headings (Dictionary History, History, CMS System Status, No Custom Flags Exist) bold | bold | 16px 700 | ✅ |
| 19 | Typography | Grid / list body text 16 px 400 | 16 | 16px 400, lh 19 | ✅ |
| 20 | Responsive | 1920 | no h-scroll | sw 1920, 0 clipped | ✅ |
| 21 | Responsive | 1440 | no h-scroll | sw 1440, 0 clipped | ✅ |
| 22 | Responsive | 1280 | no h-scroll | sw 1280, 0 clipped | ✅ |
| 23 | Responsive | 1024 | no h-scroll | sw 1024, 0 clipped | ✅ |
| 24 | Responsive | 768 | no h-scroll | sw 768, 0 clipped | ✅ |
| 25 | Responsive | 390 | no h-scroll, nothing clipped | sw 390 (no page scroll) but the 5 Record-list rows report rects outside the viewport (likely inside their own scroll box) | ⚠️ |
| 26 | Text | All spec strings on CMS tab | present | all present except "Edit Controls From: HCAEF2.T.STD" — clone shows "MCHEF2.T.STD" | ⚠️ (likely deliberate de-branding of the real org prefix; confirm intent) |
| 27 | Function | Activity ↔ CMS System Status tab switch | cursor on CMS tab, content switched | switches; `aria-selected` follows | ✅ |
| 28 | Function | Back → the entry's dictionary record (`submission-desktop-statistical-desktop` = ABS Access record; `field-map-type`) | navigates | Back link → `/test/dictionaries/access/DIVEST.COD` | ✅ |
| 29 | Function | Transaction / Current toggle | not observed | not exercised | ⏭️ |
| 30 | Function | Record-list row selection | not observed | not exercised | ⏭️ |
| 31 | Data | — (read-only screen) | — | — | ⏭️ |
| 32 | A11y | All controls named; tabs are `role=tab` with `aria-selected` | — | 0 unnamed; tabs correct | ✅ |
| 33 | Console | No errors | — | none | ✅ |

## Top mismatches
1. Right action strip should read "Edit" for the ABS Access entry (video 00:14) — history page action list in `frontend/app/test/dictionaries/[dictionary]/[entry]/history/` (or its screen component).
2. "Edit Controls From: HCAEF2.T.STD" rendered as "MCHEF2.T.STD" — seed for system-status (backend seed); confirm if intentional de-branding.
3. At 390 px the Record list rows sit outside the viewport box — check the list container's overflow at <768 px.
4. Pending Transactions box wraps differently (wider box).

## Not verified
- Exact geometry in a real 1920 window; Transaction/Current behaviour (not in video).
