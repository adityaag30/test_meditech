# Video QA: Hold Reason Dictionary (`/test/dictionaries/hold-reason`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/hold-reason (1 screenshot, 1 state)
- Clone: http://localhost:3000/test/dictionaries/hold-reason (+ Hold Reason ▼ lookup) · 2026-12-06 · Viewport 1512×805 (shared Chrome window); 1920 and responsive widths via borderless iframe
- Result: ✅ 24 Match · ❌ 1 Mismatch · ⚠️ 6 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 1 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title "Hold Reason Dictionary (EF2 TEST - TEST)" + More/Help/User/Close | yes | yes | ✅ |
| 2 | UI | Green toolbar band | yes | yes | ✅ |
| 3 | UI | Hold Reason selector (label strip + green field with ▼) | x≈556–967 at 1920 | x 544–952 at 1920 | ✅ |
| 4 | UI | Detail grid Mnemonic / Active / Name, blue labels, empty grey values | to x≈1272 | same rows, proportions match | ✅ |
| 5 | UI | Facility table with blue header | x≈556–1114 at 1920 | x 545–1101 | ✅ |
| 6 | UI | Facility table vertical scrollbar (▲/▼) | visible | none | ⚠️ |
| 7 | UI | Right panel View (highlighted) / Report | yes | yes | ✅ |
| 8 | UI | Bottom bar: faded centred History; faded Cancel right | History + Cancel greyed | History greyed; no Cancel | ⚠️ |
| 9 | UI | Lookup modal: title "Hold Reason Lookup", red ×, green strip, Search, results grid Name / Active / Mnemonic, right panel Identifier/Mnemonic/**Name**, **Active**/Inactive/Both, footer Prior (dim) / Next / Cancel | yes | all present | ✅ |
| 10 | UI | Lookup rows (20 per page, first row green) | 3M Update Issue … Facility Specific Reas 1 | same 20 rows, same order, first green | ✅ |
| 11 | UI | Full row text visible | full names ("ER DX - Missing ER Diagnosis", "FAC 5-Pending Documentation", "ADMDATE OP") | 6 cells ellipsised ("ER DX - Missing ER Diagno…", "FAC 5-Pending Documentat…", "ADMDATE …") | ❌ |
| 12 | UI | Lookup Search field state | grey (not focused) in the captured state | green, focused on open | ⚠️ |
| 13 | UI | Lookup footer | Prior / Next / Cancel | Prior / Next / Cancel + OK | ➕ |
| 14 | UI | Lookup position | below the title bar | overlaps the title bar (top ≈36 px) | ⚠️ |
| 15 | Typography | Verdana | Verdana | Verdana | ✅ |
| 16 | Typography | Title 17/700 | bold name | 17px/700 | ✅ |
| 17 | Typography | Dialog title 17/700 | bold | 17px/700 | ✅ |
| 18 | Typography | Lookup grid text size / pitch | row pitch ≈18 video (≈19 CSS); "Chart Not Received By HIM" ≈209, "Coding Manager Review" ≈181 | 16px, pitch 21; widths 219 (+5%), 192 (+6%) → looks like 15 px in the video | ⚠️ |
| 19 | Typography | Form labels 16/400 | 16 | 16px/400 | ✅ |
| 20 | Responsive | 1920 | — | no h-scroll; dialog fits | ✅ |
| 21 | Responsive | 1440 | — | no h-scroll; dialog fits | ✅ |
| 22 | Responsive | 1280 | — | no h-scroll; dialog fits | ✅ |
| 23 | Responsive | 1024 | — | no h-scroll; dialog fits | ✅ |
| 24 | Responsive | 768 | — | no h-scroll; dialog fits | ✅ |
| 25 | Responsive | 390 | — | no h-scroll; dialog full-screen | ✅ |
| 26 | Function | Hold Reason field opens the lookup | modal opened | ▼ opens it | ✅ |
| 27 | Function | Next pages the results | Next enabled, Prior disabled | Next → rows 21–34 (Facility Specific Reas 2 … Void Account in CAC- Other); Prior disabled on page 1 | ✅ |
| 28 | Function | Cancel closes the lookup, form stays empty | closed, default state | closes, form empty | ✅ |
| 29 | Function | Close → next screen | page changed to Field Map dictionary (trigger unconfirmed) | Close → `/test` (main menu) | ✅ (video transition likely via menu, unconfirmed) |
| 30 | A11y | Focus restored after Cancel | — | focus lands on `<body>`, not the ▼ trigger | ⚠️ |
| 31 | A11y | Dialog aria-modal + labelled; option buttons named | — | yes | ✅ |
| 32 | Console | Errors | — | none | ✅ |
| 33 | Data | Writes | none | not exercised | ⏭️ |

## Top mismatches
1. Lookup grid ellipsises long names/mnemonics on page 1 (6 cells); the video shows every row in full — `frontend/components/common/LookupModal` (column widths / font size; video grid text is ≈15 px).
2. Lookup opens over the title bar and has an extra OK button — `LookupModal` (top offset, footer).
3. Focus is not returned to the ▼ trigger after Cancel/Esc — `LookupModal` close handler.
4. Facility table lacks its scrollbar; bottom bar lacks the faded Cancel at the right — `frontend/components/Dictionary/` (grid + bottom bar for empty View mode).
5. Search field focused/green on open vs grey in the captured state (minor; video frame may be after focus moved).

## Not verified
- Pixel comparison in a 1920×990 visible window (shared 1512-px Chrome window).
- Selecting a hold reason and the Report flow (not observed in this page's frames).
