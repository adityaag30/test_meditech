# Video QA: DRG Reimbursement Rate Dictionary (`/test/dictionaries/drg-reimbursement-rate`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/drg-reimbursement-rate-dictionary (7 screenshots, 15 states — drawer-chat/drawer-hca/drawer-cohut named after browser bookmarks; identified by image: filtered FC lookup, DRG rate date lookup, Error dialog)
- Clone: http://localhost:3000/test/dictionaries/drg-reimbursement-rate (view), `/16` (record Capitation), `/report` · 2026-12-06 · Viewport 1512×805 (shared window not resized; widths checked in same-origin iframes)
- Result: ✅ 27 Match · ❌ 3 Mismatch · ⚠️ 4 Partial · 🚫 0 Missing in clone · ➕ 1 Extra · ⏭️ 3 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Title bar "DRG Reimbursement Rate Dictionary (EF2 TEST - TEST)  HIM Dept: SEFHIM" + tiles | present | present ("SEFHIM" bold) | ✅ |
| 2 | UI | Green band empty in view mode | empty, even after a class is picked | empty before pick; after pick shows "16 - Capitation" + "Last Edit: 10/19/24 23:15" | ➕ |
| 3 | UI | View form: "* ABS Financial Class" and "* Effective Date" in ONE bordered group | single framed group with both rows, fields to x≈1260 | two separate framed groups; fields shorter | ❌ |
| 4 | UI | Standard Rate bar, Facility/Active grid with sort arrow, Facility Rate bar | present | present (Facility ▾ sort arrow, 3 empty rows) | ✅ |
| 5 | UI | Grid scroll arrows | ▲▼ at right of grid | no scroll arrows | ⚠️ |
| 6 | UI | Right panel View / Report; current mode highlighted | View highlighted / Report highlighted | same | ✅ |
| 7 | UI | View-mode bottom bar History (centre) + Cancel (right) | faint before pick; enabled after | History disabled before pick; History + Cancel enabled after | ✅ |
| 8 | UI | Report form: Effective Date From/Thru group, Include (All/Selected/Range) + Active (Yes/No/All), ABS Financial Class list with + ×, From/Thru Mnemonic, Format Summary/Detail | present; list shows 5 row lines | present, defaults All / Yes / Summary; list is a plain grey box without row lines or scroll arrows | ⚠️ |
| 9 | UI | Report bottom bar OK at right | present | present | ✅ |
| 10 | UI | ABS Financial Class Lookup columns | Name \| Mnemonic; footer Prior/Next + Cancel | Name \| Active \| Mnemonic; footer Prior/Next + Cancel + OK | ❌ |
| 11 | UI | Lookup rows (18, sorted by name, first green) and sort panel Identifier/Mnemonic/Name (Name selected) | Blue Cross Cost Based 13 … Workers Compensation 04 | identical 18 rows & mnemonics; Name selected | ✅ |
| 12 | UI | DRG Reimbursement Rate Lookup (Search + Date grid) | "Date" grid with 10/01/22 | Date grid (10/01/24, 10/01/23, 10/01/22 for Capitation) | ✅ |
| 13 | UI | Error dialog "2 fields need to be filled in." / "Effective Date From on Report" / "Effective Date Thru on Report", red icon, OK | ≈294 px wide, all text inside | 260 px wide; every line overflows the panel by 2 px — the trailing "Report" is visibly clipped | ⚠️ |
| 14 | UI | Print Destination: Printer Preview / Description Document Manager Preview / Copies 1; right column Preview (selected), Print, Download, Mail, Archive, Preferences, Refresh; Cancel / OK | present | present, identical | ✅ |
| 15 | Typography | Verdana loaded and used on every text node and control | Verdana | yes; `fonts.check` true; 0 controls on a default font | ✅ |
| 16 | Typography | Title + "SEFHIM" | 17 px bold | 17px / 700 / 22px | ✅ |
| 17 | Typography | Field labels | ≈16 px regular | 16px / 400 / 20px | ✅ |
| 18 | Typography | Blue label bars (Standard Rate, Facility Rate…) | #25395c on #6c8192 | rgb(29,49,87) on rgb(112,150,200), 16px | ✅ |
| 19 | Typography | Panel links, footer | 16 px | 16px / 400 / 20px | ✅ |
| 20 | Text | All spec strings (view + report forms, lookups, print destination) | per spec | present | ✅ |
| 21 | Text | ABS Financial Class value after pick | name ("Blue Cross Cost Based", "Capitation") | mnemonic "16" | ❌ |
| 22 | Responsive | 1920 | recorded | no h-scroll | ✅ |
| 23 | Responsive | 1440 | — | no h-scroll | ✅ |
| 24 | Responsive | 1280 | — | no h-scroll | ✅ |
| 25 | Responsive | 1024 | — | no h-scroll | ✅ |
| 26 | Responsive | 768 | — | no h-scroll | ✅ |
| 27 | Responsive | 390 | — | no h-scroll | ✅ |
| 28 | Function | Focus/click ABS Financial Class → lookup | lookup opened while the field was focused | clicking the field only focuses it; lookup opens from the ▾ button (or keyboard) | ⚠️ |
| 29 | Function | Pick a lookup row → field filled, Effective Date focused | Capitation in field, Effective Date focused green | row highlight on click; OK fills it, Effective Date focused green | ✅ |
| 30 | Function | Effective Date ▾ → DRG Reimbursement Rate Lookup; Esc closes | lookup with dates | opens, Esc closes | ✅ |
| 31 | Function | Report → report form | report form shown | /report form | ✅ |
| 32 | Function | OK with empty dates → Error dialog; OK closes | error, closed | error shown; Enter on OK closes | ✅ |
| 33 | Function | OK with dates → Print Destination; Cancel closes | Print Destination | opens; Cancel closes | ✅ |
| 34 | A11y | Lookup buttons named ("Look up ABS Financial Class", "Look up Effective Date"); dialogs role=dialog with focus on first control | — | yes | ✅ |
| 35 | Console | Errors | — | none observed | ✅ |
| 36 | Data | Print Destination OK → report preview (writes a report run) | preview window opened | not exercised (would add a report run) | ⏭️ |
| 37 | Function | Include Selected + add Medicare PPS row via list lookup | Medicare PPS row added | not exercised | ⏭️ |
| 38 | Function | Close tile → main menu; More/Help/User | Close → main menu (s4) | not clicked | ⏭️ |

## Top mismatches
1. View form splits "ABS Financial Class" and "Effective Date" into two framed groups; video has one group with both rows. `frontend/lib/dictionaries/drg-reimbursement-rate.ts` (screen definition) / dictionary form renderer.
2. ABS Financial Class field shows the mnemonic ("16") after a pick; video shows the name ("Capitation"/"Blue Cross Cost Based"). Same screen definition / lookup field display.
3. ABS Financial Class Lookup has an extra "Active" column and an extra OK button; video shows Name | Mnemonic and only Cancel. `frontend/components/common/LookupModal` config for this lookup.
4. After a pick the green band shows "16 - Capitation" and Last Edit; the recording's band stays empty on this screen.
5. Error dialog 260 px wide clips the end of each line ("…on Report"); widen the error variant of `frontend/components/common/Modal`.
6. Field click does not open the lookup (only the ▾ button does).

## Not verified
- Pixel comparison at 1920×990 (window not resized).
- Report run (Print Destination OK → preview) and Selected-list editing not exercised to avoid writing report runs.
