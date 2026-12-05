# Video QA: Other Vendor Encoder Parameters (`/test/other-vendor-encoder-parameters`)
- Video scope: /Users/aditya3005/Projects/work/video-scoper/output/meditech/pages/other-vendor-encoder-parameters (8 screenshots, 16 states — `drawer-hca*`/`drawer-draw`/`modal-hca`/`modal-draw` are mislabelled content states, identified by image)
- Clone: http://localhost:3000/test/other-vendor-encoder-parameters · 2026-12-06 · Viewport 1920×990 (same-origin iframe in a 1512 px Chrome window)
- Result: ✅ 24 Match · ❌ 3 Mismatch · ⚠️ 5 Partial · 🚫 1 Missing in clone · ➕ 0 Extra · ⏭️ 4 Skipped

## Comparison
| # | Area | Description | Video | Clone | Status |
|---|---|---|---|---|---|
| 1 | UI | Header "Other Vendor Encoder Parameters (EF2 TEST - TEST)", Return To, More/Help/User/Close; "Last Edit:" right under header | present | present | ✅ |
| 2 | UI | Centred tab strip Encoder / Patient Class / ABS Fin. Class Override / Interface / Batch Grouper (last dim) | present | present; Batch Grouper disabled | ✅ |
| 3 | UI | Grid widths: Facility grid ≈48% of width, Patient Class ≈30%, Grouping Types ≈37%, Num/Grouper/Payer ≈61% | wide grids, left-aligned from x≈94 | all grids ≈11–24% of width (Facility ≈24%, Grouper ≈24%) | ❌ |
| 4 | UI | Grids nested in bordered/indented panels with ▲/▼ scrollbars (Facility 3 visible rows, Patient Class 3, Effective Date 3, Grouper 3) | present | flat grids, no panels/indent, no ▲/▼; Facility shows 3 rows on Patient Class tab, 7 on Encoder tab | ⚠️ |
| 5 | UI | Patient Class tab content: Facility, Patient Class (Client green), Grouping Types from Patient Class (APC / Other Vendor / 07/20/18 / Add to Eff Dates), Effective Date list (07/20/18), Num/Grouper/Payer (1 / APC / 23), Default Field Map Type = Encoder Interface, Input Packet Discharge Disp Map | present (00:12:24) | all present, same order and values | ✅ |
| 6 | UI | "Add to Eff Dates" value | checkbox ✓ | text "Y" | ❌ |
| 7 | UI | Encoder tab: Facility / Interactive Encoder grid, first facility green, "3M HDM" values | present | present | ✅ |
| 8 | UI | Facility names | "HCA Florida Aventura Hospital", "… Kendall …", "… Mercy …" | "Marlowe Coast Bayview Hospital", "… Cypress Hollow …", "… Harborline …" (fictional seed) | ⚠️ deliberate rename |
| 9 | UI | Right rail View / Edit / Report; Edit highlighted in edit mode | present | present; highlight follows mode | ✅ |
| 10 | UI | Bottom bar: History centre; Cancel (view) / Cancel + Save (edit) right | present | present | ✅ |
| 11 | UI | Edit mode: "Copy From Effective Date" link under the Grouper grid | present (00:12:35) | absent (only + / × row controls) | 🚫 |
| 12 | UI | ABS Fin. Class Override tab: "Abs Financial Class - Primary" Num/Grouper grid | present (00:12:44) | tab shows the Facility list only | ⚠️ |
| 13 | UI | Interface tab | not shown | empty panel | ⏭️ not in scope |
| 14 | UI | Report view: Include All Facilities / Selected Facilities (Selected on), Facility list, OK | present (00:13:56) | present | ✅ |
| 15 | UI | MIS Facility Lookup: Search, Mnemonic/Name/HIM Dept/Acct # Prefix, hospital rows, Unselect All, Prior/Next/Cancel/OK | hospital rows (Aventura, Kendall, Mercy …) | dialog present; first rows are BBKUNIT / LAB / LABPROF facilities, not the hospitals | ⚠️ |
| 16 | UI | Print Destination dialog: Printer / Description / Copies, Print/Download/Mail/Archive/Preferences/Refresh, Cancel/OK | present (00:13:31) | present (Preview, Print, Download, Mail, Archive, Preferences, Refresh) | ✅ |
| 17 | Typography | Verdana loaded | Verdana | Verdana | ✅ |
| 18 | Typography | Title 17 px bold | §1a | 17 px 700 | ✅ |
| 19 | Typography | Tabs 16 px | 16 px | 16 px #2c3e5a; selected #e3e8ed; Batch Grouper #8e9aa8 | ✅ |
| 20 | Typography | Grid headers / cells 16 px | 16 px | 16 px #1d3157 on #7096c8 | ✅ |
| 21 | Typography | "Grouping Types from Patient Class" heading bold | ≈17 px bold | rendered as centred caption, regular weight | ⚠️ |
| 22 | Typography | Rail / bottom buttons 16 px | ≈14–16 px | 16 px | ✅ |
| 23 | Text | Quoted labels (Facility, Interactive Encoder, Patient Class, Client, Emergency Room Patients, Inpatients, Grouping Type, Grouping Source, Effective Date, Add to Eff Dates, APC, Other Vendor, 07/20/18, Num, Grouper, Payer, Default Field Map Type, Input Packet Discharge Disp Map, Encoder Interface, History, Cancel, Save) | as spec | present | ✅ |
| 24 | Responsive | 1440 | — | no h-scroll, nothing clipped | ✅ |
| 25 | Responsive | 1280 | — | ok | ✅ |
| 26 | Responsive | 1024 | — | ok | ✅ |
| 27 | Responsive | 768 | — | ok, modes menu | ✅ |
| 28 | Responsive | 390 | — | ok | ✅ |
| 29 | Function | Tabs switch | switch | switch (Encoder / Patient Class / ABS Fin. / Interface) | ✅ |
| 30 | Function | Edit → edit mode with Cancel / Save; Cancel leaves edit mode | shown | works; Cancel returns to view without saving | ✅ |
| 31 | Function | Report → facility report view; OK → Print Destination; Cancel closes | shown | works | ✅ |
| 32 | Function | Add facility (+) → MIS Facility Lookup; Esc closes | shown | works | ✅ |
| 33 | Function | Copy From Effective Date dialog, Date picker, Financial Classes lookup, MIS Field Map Type Lookup | shown (states) | Copy From Effective Date unreachable (row 11); others not exercised | ❌ / ⏭️ |
| 34 | Console | no errors | — | none | ✅ |
| 35 | Data | Save in edit mode | not observed | not exercised (would change shared seed) | ⏭️ |
| 36 | Function | History button | not observed | not exercised | ⏭️ |
| 37 | Function | Cancel (view) → main menu | page → main-menu (trigger unconfirmed) | not exercised | ⏭️ |

## Top mismatches
1. Grids are ≈half the recorded widths and lack the bordered, indented panels and ▲/▼ scrollbars — layout in the encoder-parameters screen component (`frontend/app/test/other-vendor-encoder-parameters/page.tsx` → `frontend/components/Parameters/`).
2. Edit mode has no "Copy From Effective Date" link, so the Copy From Effective Date dialog (state `modal-copy-from-effective-date`) cannot be reached — same component.
3. "Add to Eff Dates" renders "Y" instead of a checkbox ✓.
4. ABS Fin. Class Override tab shows only the Facility list, not the "Abs Financial Class - Primary" Num/Grouper grid (state `modal-abs-financial-class-primary`).
5. MIS Facility Lookup lists lab/blood-bank facilities first instead of the hospitals shown in the video — seed / lookup filter (`frontend/components/common/FacilityLookup`).

## Not verified
- Save, History, view-mode Cancel navigation, Date picker, Financial Classes and MIS Field Map Type lookups (edit-mode writes avoided).
- Pixel-exact geometry (camera footage); `resize_window` not used (shared window, iframe used).
