"""Seed content of the outpatient code-set dictionaries: HCPCS/CPT, HCPCS/CPT Modifier, APC and
their version dictionaries (public CMS / AMA code sets; short descriptors as the files print them)."""

from __future__ import annotations

from datetime import date

# slug: (title, key label, lookup title, versioned, editable, has facilities, edit controls)
OUTPATIENT_DICTIONARIES = {
    "hcpcs-cpt-version": (
        "HCPCS/CPT Version Dictionary", "HCPCS/CPT Version", "HCPCS/CPT Version Lookup", False, False, False, None,
    ),
    "hcpcs-cpt": ("HCPCS/CPT Dictionary", "HCPCS/CPT", "HCPCS/CPT Lookup", True, False, False, None),
    "hcpcs-cpt-modifier": (
        "HCPCS/CPT Modifier Dictionary", "HCPCS/CPT Modifier", "HCPCS/CPT Modifier Lookup", False, False, False, None,
    ),
    "apc-version": ("APC Version Dictionary", "APC Version", "APC Version Lookup", False, False, False, None),
    "apc": ("APC Dictionary", "APC", "APC Lookup", True, False, False, None),
    "apg-version": ("APG Version Dictionary", "APG Version", "APG Version Lookup", False, False, False, None),
    "apg": ("Ambulatory Patient Grouping Dictionary", "APG", "APG Lookup", True, False, False, None),
    "apg-mdc": ("APG MDC Dictionary", "APG MDC", "APG MDC Lookup", True, False, False, None),
    "asc-group": ("ASC Group Dictionary", "ASC Group", "ASC Group Lookup", False, False, False, None),
}

# Dictionaries versioned by another dictionary's entries (not by the grouper versions).
VERSION_DICTIONARIES = {
    "hcpcs-cpt": "hcpcs-cpt-version",
    "apc": "apc-version",
    "apg": "apg-version",
    "apg-mdc": "apg-version",
}

# Annual HCPCS/CPT releases: (mnemonic, effective date, content-load stamp, loaded by).
HCPCS_VERSIONS = [
    ("20210101", date(2021, 1, 1), "12/10/25 12:54", "Mt,Meditech"),
    ("20220101", date(2022, 1, 1), "12/10/25 12:54", "Mt,Meditech"),
    ("20230101", date(2023, 1, 1), "12/10/25 12:54", "Mt,Meditech"),
    ("20240101", date(2024, 1, 1), "12/10/25 12:54", "Mt,Meditech"),
    ("20250101", date(2025, 1, 1), "12/10/25 12:54", "Mt,Meditech"),
    ("20260101", date(2026, 1, 1), "12/17/25 12:30", "Background Daemon"),
]

# (code, short descriptor, level, inpatient only). Level I = CPT, Level II = HCPCS national codes.
HCPCS_CODES = [
    ("0001A", "ADM SARSCOV2 30MCG/0.3ML 1ST", "I", False),
    ("0001F", "HEART FAILURE COMPOSITE", "I", False),
    ("0002A", "ADM SARSCOV2 30MCG/0.3ML 2ND", "I", False),
    ("0002M", "LIVER DIS 10 ASSAYS W/ASH", "I", False),
    ("0003A", "ADM SARSCOV2 30MCG/0.3ML 3RD", "I", False),
    ("0003M", "LIVER DIS 10 ASSAYS W/NASH", "I", False),
    ("0004A", "ADM SARSCOV2 30MCG/0.3ML BST", "I", False),
    ("0004M", "SCOLIOSIS DNA ALYS", "I", False),
    ("0005F", "OSTEOARTHRITIS COMPOSITE", "I", False),
    ("0006M", "ONC HEP GENE RISK CLASSIFIER", "I", False),
    ("0007M", "ONC GASTRO 51 GENE NOMOGRAM", "I", False),
    ("00100", "ANESTH SALIVARY GLAND", "I", False),
    ("00102", "ANESTH REPAIR OF CLEFT LIP", "I", False),
    ("00103", "ANESTH BLEPHAROPLASTY", "I", False),
    ("00104", "ANESTH ELECTROSHOCK", "I", False),
    ("0011A", "ADM SARSCOV2 100MCG/0.5ML1ST", "I", False),
    ("0011M", "ONC PRST8 CA MRNA 12 GEN ALG", "I", False),
    ("00120", "ANESTH EAR SURGERY", "I", False),
    ("00124", "ANESTH EAR EXAM", "I", False),
    ("00126", "ANESTH TYMPANOTOMY", "I", False),
    ("00140", "ANESTH PROCEDURES ON EYE", "I", False),
    ("00142", "ANESTH LENS SURGERY", "I", False),
    ("33533", "CABG ARTERIAL SINGLE", "I", True),
    ("36415", "ROUTINE VENIPUNCTURE", "I", False),
    ("47135", "TRANSPLANTATION OF LIVER", "I", True),
    ("71046", "X-RAY EXAM CHEST 2 VIEWS", "I", False),
    ("80053", "COMPREHEN METABOLIC PANEL", "I", False),
    ("85025", "COMPLETE CBC W/AUTO DIFF WBC", "I", False),
    ("93000", "ELECTROCARDIOGRAM COMPLETE", "I", False),
    ("99213", "OFFICE O/P EST LOW 20 MIN", "I", False),
    ("99214", "OFFICE O/P EST MOD 30 MIN", "I", False),
    ("A0425", "GROUND MILEAGE", "II", False),
    ("A0427", "ALS1-EMERGENCY", "II", False),
    ("A9552", "F18 FDG", "II", False),
    ("G0008", "ADMN INFLUENZA VIRUS VAC", "II", False),
    ("G0009", "ADMIN PNEUMOCOCCAL VACCINE", "II", False),
    ("G0283", "ELEC STIM OTHER THAN WOUND", "II", False),
    ("J0129", "ABATACEPT INJECTION", "II", False),
    ("J1100", "DEXAMETHASONE SODIUM PHOS", "II", False),
    ("J3301", "TRIAMCINOLONE A INJ NOS", "II", False),
]

# Long description of 0005F as the 01/01/2026 release loaded it.
OSTEOARTHRITIS_LONG = (
    "Osteoarthritis assessed (OA) Includes assessment of all the following components: Osteoarthritis "
    "symptoms and functional status assessed (1006F) Use of anti-inflammatory or over-the-counter (OTC) "
    "analgesic medication (1007F) Initial examination of the involved joint(s) (includes visual "
    "inspection, palpation, range of motion) (2004F)"
)

# Code edits that apply to HCPCS/CPT codes (code-edit dictionary, category HCPCS).
HCPCS_CODE_EDITS = [
    ("CPT EFF DATE", "HCPCS/CPT Effective Date"),
    ("CPT NON COVERED", "HCPCS/CPT Non Covered"),
    ("CPT OUT OF SCOPE", "HCPCS/CPT Out of Scope"),  # @csync-ignore product code-edit name in the code-edit catalog
    ("CPT QUEST COVERAGE", "HCPCS/CPT Questionable Coverage"),
    ("CPT UNLISTED", "HCPCS/CPT Unlisted"),
    ("CPT SEX", "HCPCS/CPT Valid Sex"),
]

# (modifier, name, level, anesthesia modifier)
MODIFIERS = [
    ("1P", "PERFORMANCE MEASURE EXCLUSION MODIFIER", "I", False),
    ("22", "INCREASED PROCEDURAL SERVICES", "I", False),
    ("23", "UNUSUAL ANESTHESIA", "I", True),
    ("24", "UNRELATED EVALUATION AND MANAGEMENT", "I", False),
    ("25", "SIGNIFICANT, SEPARATELY IDENTIFIABLE", "I", False),
    ("26", "PROFESSIONAL COMPONENT", "I", False),
    ("27", "MULTIPLE OUTPATIENT HOSPITAL E/M", "I", False),
    ("2P", "PERFORMANCE MEASURE EXCLUSION MODIFIER", "I", False),
    ("32", "MANDATED SERVICES", "I", False),
    ("33", "PREVENTIVE SERVICES", "I", False),
    ("3P", "PERFORMANCE MEASURE EXCLUSION MODIFIER", "I", False),
    ("47", "ANESTHESIA BY SURGEON", "I", True),
    ("50", "BILATERAL PROCEDURE", "I", False),
    ("51", "MULTIPLE PROCEDURES", "I", False),
    ("52", "REDUCED SERVICES", "I", False),
    ("53", "DISCONTINUED PROCEDURE", "I", False),
    ("54", "SURGICAL CARE ONLY", "I", False),
    ("55", "POSTOPERATIVE MANAGEMENT ONLY", "I", False),
    ("56", "PREOPERATIVE MANAGEMENT ONLY", "I", False),
    ("57", "DECISION FOR SURGERY", "I", False),
    ("58", "STAGED OR RELATED PROCEDURE", "I", False),
    ("59", "DISTINCT PROCEDURAL SERVICE", "I", False),
    ("76", "REPEAT PROCEDURE BY SAME PHYSICIAN", "I", False),
    ("77", "REPEAT PROCEDURE BY ANOTHER PHYSICIAN", "I", False),
    ("78", "UNPLANNED RETURN TO OR", "I", False),
    ("79", "UNRELATED PROCEDURE DURING POSTOP", "I", False),
    ("91", "REPEAT CLINICAL DIAGNOSTIC LAB TEST", "I", False),
    ("95", "SYNCHRONOUS TELEMEDICINE SERVICE", "I", False),
    ("AA", "ANESTHESIA PERF PERSONALLY BY ANESTHESIOLOGIST", "II", True),
    ("AE", "REGISTERED DIETICIAN", "II", False),
    ("GA", "WAIVER OF LIABILITY STATEMENT ON FILE", "II", False),
    ("GY", "ITEM OR SERVICE STATUTORILY EXCLUDED", "II", False),
    ("LT", "LEFT SIDE", "II", False),
    ("QK", "MED DIR 2-4 CONCURRENT ANES PROC", "II", True),
    ("QW", "CLIA WAIVED TEST", "II", False),
    ("RT", "RIGHT SIDE", "II", False),
    ("TC", "TECHNICAL COMPONENT", "II", False),
    ("XE", "SEPARATE ENCOUNTER", "II", False),
    ("XS", "SEPARATE STRUCTURE", "II", False),
]

MODIFIER_24_LONG = (
    "Unrelated Evaluation and Management Service by the Same Physician or Other Qualified Health Care "
    "Professional During a Postoperative Period: The physician or other qualified health care professional "
    "may need to indicate that an evaluation and management service was performed during a postoperative "
    "period for a reason(s) unrelated to the original procedure. This circumstance may be reported by adding "
    "modifier 24 to the appropriate level of E/M service."
)

_MONTHS = {1: "January", 4: "April", 7: "July", 10: "October"}


def apc_versions() -> list[tuple[str, date, str]]:
    """Quarterly APC releases 10/01/2021 … 07/01/2026: (mnemonic, effective date, name)."""
    out: list[tuple[str, date, str]] = []
    year, month = 2021, 10
    while (year, month) <= (2026, 7):
        effective = date(year, month, 1)
        out.append((effective.strftime("%Y%m%d"), effective, f"{_MONTHS[month]} 1, {year} APC Version"))
        year, month = (year + 1, 1) if month == 10 else (year, month + 3)
    return out


# When each APC release was loaded (older releases came in with the 12/10/25 conversion).
APC_VERSION_LOADS = {
    "20260101": ("12/18/25 06:05", "Background Daemon"),
    "20260401": ("03/20/26 06:12", "Background Daemon"),
    "20260701": ("06/19/26 06:08", "Background Daemon"),
}
APC_CONVERSION_LOAD = ("12/10/25 11:37", "Mt,Meditech")

# APC entries are kept for the releases from 10/01/2025 on.
APC_ENTRY_VERSIONS = ["20251001", "20260101", "20260401", "20260701"]

# OPPS conversion factor (CY 2025) used to derive the payment rate from the relative weight.
APC_CONVERSION_FACTOR = 89.169

# (APC, title, status indicator, relative weight); status G = pass-through drug paid at a set rate.
APCS = [
    ("1491", "New Technology - Level 1A ($0-$10)", "S", 0.0561),
    ("5012", "Level 2 Examinations and Related Services", "V", 1.5104),
    ("5021", "Level 1 Type A ED Visits", "V", 0.8826),
    ("5022", "Level 2 Type A ED Visits", "V", 1.5765),
    ("5023", "Level 3 Type A ED Visits", "V", 2.7651),
    ("5024", "Level 4 Type A ED Visits", "V", 4.4583),
    ("5025", "Level 5 Type A ED Visits", "V", 6.5491),
    ("5071", "Level 1 Excision/ Biopsy/ Incision and Drainage", "T", 7.6112),
    ("5301", "Level 1 Upper GI Procedures", "T", 10.0617),
    ("5371", "Level 1 Urology and Related Services", "T", 2.6170),
    ("5521", "Level 1 Imaging without Contrast", "S", 1.0328),
    ("5522", "Level 2 Imaging without Contrast", "S", 1.2797),
    ("5523", "Level 3 Imaging without Contrast", "S", 2.6512),
    ("5571", "Level 1 Imaging with Contrast", "S", 2.5040),
    ("5691", "Level 1 Drug Administration", "S", 0.5174),
    ("5692", "Level 2 Drug Administration", "S", 0.7612),
    ("5693", "Level 3 Drug Administration", "S", 2.1211),
    ("5694", "Level 4 Drug Administration", "S", 3.5045),
    ("5731", "Level 1 Minor Procedures", "Q1", 0.3157),
    ("709", "Flortaucipir inj 1 millicuri", "G", 0.0),
    ("8011", "Comprehensive Observation Services", "J2", 26.6134),
]

# Pass-through payment rates (no relative weight).
APC_FIXED_RATES = {"709": 3710.0}
