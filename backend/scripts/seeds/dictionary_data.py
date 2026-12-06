"""Seed content for the dictionary framework (codes copied from the public ICD-10-CM set;
people, facilities and devices are the fictional Marlowe Coast Health identities)."""

from __future__ import annotations

from datetime import date

# (mnemonic, name, initials, is_provider, device) — id order matters: id 1 is the signed-on user.
STAFF = [
    ("HBR4417", "Bramwell,Hollis", "HB", False, "MCWQUAP36EFL2"),
    ("JLO2208", "Lowell,Juniper", "JL", False, "MCWQUAP09EFL2"),
    ("MT", "Mt,Meditech", "MM", False, "MCWPRAS02EFL2"),
    ("BGD", "Background Daemon", "BD", False, "MCWQBGC02EFL2"),
    ("ROK3391", "Okafor,Renata", "RO", False, "MCWQUAP10EFL2"),
    ("MTH5520", "Thibault,Marisol", "MT", False, "MCWQUAP22EFL2"),
    ("DPE6604", "Pemberton,Delia", "DP", False, "MCWQUAP41EFL2"),
    ("CVA1187", "Vance,Cormac", "CV", False, "MCWQUAP17EFL2"),
    ("NAS3925", "Ashby,Noor", "NA", False, "MCWQUAP28EFL2"),
    ("RDE5068", "Delacroix,Rafe", "RD", True, "MCWQUAP05EFL2"),
]

GROUPER_VERSIONS = [
    ("39", date(2021, 10, 1)),
    ("39.1", date(2022, 4, 1)),
    ("40", date(2022, 10, 1)),
    ("40.1", date(2023, 4, 1)),
    ("41", date(2023, 10, 1)),
    ("41.1", date(2024, 4, 1)),
    ("42", date(2024, 10, 1)),
    ("42.1", date(2025, 4, 1)),
    ("43", date(2025, 10, 1)),
    ("43.1", date(2026, 4, 1)),
]

# (mnemonic, name, HIM dept, acct prefix)
FACILITIES = [
    ("BBKUNIT", "BBK Unit/Donor Facility", "LAB", "XB"),
    ("MCBV", "Marlowe Coast Bayview Hospital", "SEFHIM", "V"),
    ("MCBVCC", "Z.LEGACY Bayview Cancer Ctr", "ZSEFHIM", "ZE"),
    ("MCCH", "Marlowe Coast Cypress Hollow Hospital", "SEFHIM", "K"),
    ("MCCHAMB", "Marlowe Coast Cypress Hollow Clinics", "SEFHIM", "KB"),
    ("MCHL", "Marlowe Coast Harborline Hospital", "SEFHIM", "D"),
    ("MCHLAMB", "Marlowe Coast Harborline Clinics", "SEFHIM", "DB"),
    ("MCNG", "Marlowe Coast Northgate Hospital", "SEFHIM", "J"),
    ("MCPG", "Z.LEGACY Pinegate General", "ZSEFHIM", "ZY"),
    ("MCSV", "Z.LEGACY Sister Vivienne Hosp", "ZSEFHIM", "XE"),
    ("MCOM", "Marlowe Coast Oakmere Hospital", "SEFHIM", "H"),
    ("MCLU", "Marlowe Coast Lakeshore University Hosp", "SEFHIM", "F"),
    ("MCWB", "Marlowe Coast Westbrook Hospital", "SEFHIM", "W"),
    ("LAB", "LAB Census", "LAB", "C"),
    ("LABPROF", "LAB Proficiency Facility", "LAB", "XN"),
    ("PATH", "PTH Historical", "LAB", "XP"),
]

# Inpatient hospitals (the facility lookups of the abstracting routines list only these).
HOSPITAL_FACILITIES = ["MCBV", "MCCH", "MCHL", "MCNG", "MCOM", "MCLU", "MCWB"]

ACUTE_FACILITIES = ["MCBV", "MCCH", "MCCHAMB", "MCHL", "MCHLAMB", "MCNG", "MCOM", "MCLU", "MCWB"]

ACCESS_EDIT_CONTROLS = {
    "source": "MCHEF2.T.STD",
    "actual_update": [["Default", "Always"], ["Setting", "Always"], ["Lock", ""], ["Update", ""]],
    "permit_local_entry": [["Setting", "N"], ["End Date", ""], ["Lock", ""], ["Update", ""]],
    "records": [
        ["CoderWorklistGroups", "Always", "Always", "Open", ""],
        ["CoderWorklists", "Always", "Always", "Open", ""],
        ["CollectionNoteAppls", "Always", "Always", "Open", ""],
        ["Defaults", "Always", "Always", "Open", ""],
    ],
    "fields": [["CoderWorklistGroupExpanded", "Always", "Always", "Open", ""]],
}

# slug: (title, key label, lookup title, versioned, editable, has facilities, edit controls)
DICTIONARIES = {
    "icd-diagnosis": ("ICD Diagnosis Dictionary", "ICD Diagnosis", "ICD Diagnosis Lookup", True, False, False, None),
    "code-edit": ("MIS ABS Code Edit Dictionary", "Code Edit", "Abstracting Code Edit Lookup", False, False, False, None),
    "apgar-score": ("APGAR Score Dictionary", "APGAR Score", "APGAR Score Lookup", False, False, True, None),
    "file-format": ("ABS File Format Dictionary", "File Format", "File Format Lookup", False, True, True, None),
    "hold-reason": ("Hold Reason Dictionary", "Hold Reason", "Hold Reason Lookup", False, False, True, None),
    "access": ("ABS Access Dictionary", "Access", "ABS Access Lookup", False, True, False, ACCESS_EDIT_CONTROLS),
    "coder-capacity": ("ABS Coder Capacity Dictionary", "Coder", "ABS Coder Capacity Lookup", False, True, False, None),
    "field-map-type": ("Field Map Type Dictionary", "Field Map Type", "MIS Field Map Type Lookup", False, False, False, None),
    "check": ("Check Dictionary", "Check", "Check Lookup", False, True, False, None),
    "claim-data-set": ("Claim Data Set Dictionary", "Claim Data Set", "Claim Data Set Lookup", False, True, False, None),
    "icd-procedure": ("ICD Procedure Dictionary", "ICD Procedure", "ICD Procedure Lookup", True, False, False, None),
    "major-diagnostic-category": (
        "Major Diagnostic Category Dictionary", "Major Diagnostic Category", "Major Diagnostic Category Lookup",
        True, False, False, None,
    ),
    "icd-diagnosis-classification": (
        "ICD Diagnosis Classification Dictionary", "ICD Diagnosis Classification",
        "ICD Diagnosis Classification Lookup", False, False, False, None,
    ),
    "diagnosis-source": ("Diagnosis Source Dictionary", "Diagnosis Source", "Diagnosis Source Lookup", False, False, False, None),
    "abs-financial-class": (
        "ABS Financial Class Dictionary", "ABS Financial Class", "ABS Financial Class Lookup", False, False, False, None,
    ),
    "drg-cost-weight-los": (
        "DRG Cost Weight and LOS Dictionary", "DRG", "CMS Diagnostic Related Group Lookup", True, False, False, None,
    ),
    "drg-reimbursement-rate": (
        "DRG Reimbursement Rate Dictionary", "ABS Financial Class", "ABS Financial Class Lookup", False, False, True, None,
    ),
    "non-cms-drg": (
        "Non-CMS Diagnostic Related Group Dictionary", "Non-CMS DRG", "Non-CMS Diagnostic Related Group Lookup",
        True, False, False, None,
    ),
    "grouper": ("Grouper Dictionary", "Grouper Name", "Grouper Name Lookup", False, False, False, None),
    "grouper-version": ("Grouper Version Dictionary", "Grouper Version", "Grouper Version Lookup", False, False, False, None),
}

# Dictionaries whose mnemonics are numbers, listed in numeric order by the Mnemonic lookup.
NUMERIC_KEY_DICTIONARIES = {"major-diagnostic-category"}

# ICD-10-PCS table 001 (Central Nervous System and Cranial Nerves, Bypass): body part 6
# Cerebral Ventricle, Open approach. Device × qualifier (destination) as in the public code set.
PCS_001_DEVICES = [
    ("7", "with Autologous Tissue Substitute"),
    ("J", "with Synthetic Substitute"),
    ("K", "with Nonautologous Tissue Substitute"),
]
PCS_001_DESTINATIONS = [
    ("0", "Nasopharynx"),
    ("1", "Mastoid Sinus"),
    ("2", "Atrium"),
    ("3", "Blood Vessel"),
    ("4", "Pleural Cavity"),
    ("5", "Intestine"),
    ("6", "Peritoneal Cavity"),
    ("7", "Urinary Tract"),
    ("8", "Bone Marrow"),
    ("A", "Subgaleal Space"),
    ("B", "Cerebral Cisterns"),
]


def icd_procedures() -> list[tuple[str, str]]:
    """(code, name) of the seeded ICD-10-PCS codes, table header first."""
    rows = [("001", "Central Nervous System and Cranial Nerves, Bypass")]
    for device, device_name in PCS_001_DEVICES:
        for qualifier, destination in PCS_001_DESTINATIONS:
            rows.append(
                (f"00160{device}{qualifier}", f"Bypass Cerebral Ventricle to {destination} {device_name}, Open Approach")
            )
    rows.append(("00160ZB", "Bypass Cerebral Ventricle to Cerebral Cisterns, Open Approach"))
    return rows


# MS-DRG Major Diagnostic Categories (public grouper names, as the grouper prints them).
MDCS = [
    ("1", "DISEASES & DISORDERS OF THE NERVOUS SYSTEM"),
    ("2", "DISEASES & DISORDERS OF THE EYE"),
    ("3", "DISEASES & DISORDERS OF THE EAR, NOSE, MOUTH & THROAT"),
    ("4", "DISEASES & DISORDERS OF THE RESPIRATORY SYSTEM"),
    ("5", "DISEASES & DISORDERS OF THE CIRCULATORY SYSTEM"),
    ("6", "DISEASES & DISORDERS OF THE DIGESTIVE SYSTEM"),
    ("7", "DISEASES & DISORDERS OF THE HEPATOBILIARY SYSTEM & PANCREAS"),
    ("8", "DISEASES & DISORDERS OF THE MUSCULOSKELETAL SYSTEM & CONN TISSUE"),
    ("9", "DISEASES & DISORDERS OF THE SKIN, SUBCUTANEOUS TISSUE & BREAST"),
    ("10", "ENDOCRINE, NUTRITIONAL & METABOLIC DISEASES & DISORDERS"),
    ("11", "DISEASES & DISORDERS OF THE KIDNEY & URINARY TRACT"),
    ("12", "DISEASES & DISORDERS OF THE MALE REPRODUCTIVE SYSTEM"),
    ("13", "DISEASES & DISORDERS OF THE FEMALE REPRODUCTIVE SYSTEM"),
    ("14", "PREGNANCY, CHILDBIRTH & THE PUERPERIUM"),
    ("15", "NEWBORNS & OTHER NEONATES WITH CONDTN ORIG IN PERINATAL PERIOD"),
    ("16", "DISEASES & DISORDERS OF BLOOD, BLOOD FORMING ORGANS, IMMUNOLOG DISORD"),
    ("17", "MYELOPROLIFERATIVE DISEASES & DISORDERS, POORLY DIFFERENTIATED NEOPLASM"),
    ("18", "INFECTIOUS & PARASITIC DISEASES, SYSTEMIC OR UNSPECIFIED SITES"),
    ("19", "MENTAL DISEASES & DISORDERS"),
    ("20", "ALCOHOL/DRUG USE & ALCOHOL/DRUG INDUCED ORGANIC MENTAL DISORDERS"),
    ("21", "INJURIES, POISONINGS & TOXIC EFFECTS OF DRUGS"),
    ("22", "BURNS"),
    ("23", "FACTORS INFLUENCING HLTH STAT & OTHR CONTACTS WITH HLTH SERVCS"),
    ("24", "MULTIPLE SIGNIFICANT TRAUMA"),
    ("25", "HUMAN IMMUNODEFICIENCY VIRUS INFECTIONS"),
]

# Diagnosis sources (where a diagnosis was recorded), standard content.
DIAGNOSIS_SOURCES = [
    ("ABS", "Abstracting"),
    ("ABS Conv", "ABS Conversion"),
    ("ADT", "ADT Interface"),
    ("AMB", "Ambulatory"),
    ("AMBRC", "Ambulatory Registration"),
    ("AOM", "Ambulatory Order Management"),
    ("ARM", "Authorization and Referral Management"),
    ("CHG FWD", "Charge Forwarding"),
    ("CWS", "Community Wide Scheduling"),
    ("EDM", "Emergency Department Management"),
    ("EmrClinDoc", "Clinical Documentation"),
    ("EmrPatRegistry", "Patient Registries"),
    ("LAB", "Laboratory"),
    ("OM", "Order Management"),
    ("RAD", "Radiology"),
    ("REG", "Registration"),
    ("SUR", "Surgery"),
]

# ICD-10-CM A00–A09 (public code set). Category headers are descriptor-only (not codable).
ICD_A00_A09 = [
    ("A00", "Cholera"),
    ("A00.0", "Cholera due to Vibrio cholerae 01, biovar cholerae"),
    ("A00.1", "Cholera due to Vibrio cholerae 01, biovar eltor"),
    ("A00.9", "Cholera, unspecified"),
    ("A01", "Typhoid and paratyphoid fevers"),
    ("A01.0", "Typhoid fever"),
    ("A01.00", "Typhoid fever, unspecified"),
    ("A01.01", "Typhoid meningitis"),
    ("A01.02", "Typhoid fever with heart involvement"),
    ("A01.03", "Typhoid pneumonia"),
    ("A01.04", "Typhoid arthritis"),
    ("A01.05", "Typhoid osteomyelitis"),
    ("A01.09", "Typhoid fever with other complications"),
    ("A01.1", "Paratyphoid fever A"),
    ("A01.2", "Paratyphoid fever B"),
    ("A01.3", "Paratyphoid fever C"),
    ("A01.4", "Paratyphoid fever, unspecified"),
    ("A02", "Other salmonella infections"),
    ("A02.0", "Salmonella enteritis"),
    ("A02.1", "Salmonella sepsis"),
    ("A02.2", "Localized salmonella infections"),
    ("A02.20", "Localized salmonella infection, unspecified"),
    ("A02.21", "Salmonella meningitis"),
    ("A02.22", "Salmonella pneumonia"),
    ("A02.23", "Salmonella arthritis"),
    ("A02.24", "Salmonella osteomyelitis"),
    ("A02.25", "Salmonella pyelonephritis"),
    ("A02.29", "Salmonella with other localized infection"),
    ("A02.8", "Other specified salmonella infections"),
    ("A02.9", "Salmonella infection, unspecified"),
    ("A03", "Shigellosis"),
    ("A03.0", "Shigellosis due to Shigella dysenteriae"),
    ("A03.1", "Shigellosis due to Shigella flexneri"),
    ("A03.2", "Shigellosis due to Shigella boydii"),
    ("A03.3", "Shigellosis due to Shigella sonnei"),
    ("A03.8", "Other shigellosis"),
    ("A03.9", "Shigellosis, unspecified"),
    ("A04", "Other bacterial intestinal infections"),
    ("A04.0", "Enteropathogenic Escherichia coli infection"),
    ("A04.1", "Enterotoxigenic Escherichia coli infection"),
    ("A04.2", "Enteroinvasive Escherichia coli infection"),
    ("A04.3", "Enterohemorrhagic Escherichia coli infection"),
    ("A04.4", "Other intestinal Escherichia coli infections"),
    ("A04.5", "Campylobacter enteritis"),
    ("A04.6", "Enteritis due to Yersinia enterocolitica"),
    ("A04.7", "Enterocolitis due to Clostridioides difficile"),
    ("A04.71", "Enterocolitis due to Clostridioides difficile, recurrent"),
    ("A04.72", "Enterocolitis due to Clostridioides difficile, not specified as recurrent"),
    ("A04.8", "Other specified bacterial intestinal infections"),
    ("A04.9", "Bacterial intestinal infection, unspecified"),
    ("A05", "Other bacterial foodborne intoxications, not elsewhere classified"),
    ("A05.0", "Foodborne staphylococcal intoxication"),
    ("A05.1", "Botulism food poisoning"),
    ("A05.2", "Foodborne Clostridium perfringens [Clostridium welchii] intoxication"),
    ("A05.3", "Foodborne Vibrio parahaemolyticus intoxication"),
    ("A05.4", "Foodborne Bacillus cereus intoxication"),
    ("A05.5", "Foodborne Vibrio vulnificus intoxication"),
    ("A05.8", "Other specified bacterial foodborne intoxications"),
    ("A05.9", "Bacterial foodborne intoxication, unspecified"),
    ("A06", "Amebiasis"),
    ("A06.0", "Acute amebic dysentery"),
    ("A06.1", "Chronic intestinal amebiasis"),
    ("A06.2", "Amebic nondysenteric colitis"),
    ("A06.3", "Ameboma of intestine"),
    ("A06.4", "Amebic liver abscess"),
    ("A06.5", "Amebic lung abscess"),
    ("A06.6", "Amebic brain abscess"),
    ("A06.7", "Cutaneous amebiasis"),
    ("A06.8", "Amebic infection of other sites"),
    ("A06.81", "Amebic cystitis"),
    ("A06.82", "Other amebic genitourinary infections"),
    ("A06.89", "Other amebic infections"),
    ("A06.9", "Amebiasis, unspecified"),
    ("A07", "Other protozoal intestinal diseases"),
    ("A07.0", "Balantidiasis"),
    ("A07.1", "Giardiasis [lambliasis]"),
    ("A07.2", "Cryptosporidiosis"),
    ("A07.3", "Isosporiasis"),
    ("A07.4", "Cyclosporiasis"),
    ("A07.8", "Other specified protozoal intestinal diseases"),
    ("A07.9", "Protozoal intestinal disease, unspecified"),
    ("A08", "Viral and other specified intestinal infections"),
    ("A08.0", "Rotaviral enteritis"),
    ("A08.1", "Acute gastroenteropathy due to Norwalk agent and other small round viruses"),
    ("A08.11", "Acute gastroenteropathy due to Norwalk agent"),
    ("A08.19", "Acute gastroenteropathy due to other small round viruses"),
    ("A08.2", "Adenoviral enteritis"),
    ("A08.3", "Other viral enteritis"),
    ("A08.31", "Calicivirus enteritis"),
    ("A08.32", "Astrovirus enteritis"),
    ("A08.39", "Other viral enteritis"),
    ("A08.4", "Viral intestinal infection, unspecified"),
    ("A08.8", "Other specified intestinal infections"),
    ("A09", "Infectious gastroenteritis and colitis, unspecified"),
]

# ICD codes that subdivide further (not valid for coding on their own).
ICD_HEADERS = {
    "A00", "A01", "A01.0", "A02", "A02.2", "A03", "A04", "A04.7", "A05", "A06", "A06.8",
    "A07", "A08", "A08.1", "A08.3",
}

# Abstracting code edits (Abstracting Code Edit Lookup).
CODE_EDITS = [
    ("DX E CODE", "Dx E-Code"),
    ("DX AGE MAX", "Dx Maximum Age"),
    ("DX AGE MIN", "Dx Minimum Age"),
    ("DX UNSPECIFIED", "Dx Unspecified"),
    ("DX SEX", "Dx Valid Sex"),
    ("PRIN DX MANIFEST", "Manifestation Principal Dx"),
    ("PRIN DX NON SPECIFIC", "Non Specific Principal Dx"),
    ("PRIN DX QUEST ADM", "Questionable Admission"),
    ("PRIN DX REQ SEC", "Requires Secondary Dx"),
    ("PRIN DX UNACCEPTABLE", "Unacceptable Principal Dx"),
]

# (mnemonic, name, active, facility mnemonics or None for every acute facility)
HOLD_REASONS = [
    ("360_2NDLVL", "Prebill Review Hold", True, None),
    ("3M", "3M Update Issue", True, None),
    ("ADMDATE IP", "Admit Date Discrep IP", True, None),
    ("ADMDATE OP", "Admit Date Discrep OP", True, None),
    ("AGS IR", "AGS Internal Review", True, None),
    ("CX", "Cancelled Procedure/Acct", True, None),
    ("CLC", "Cannot Locate Chart", True, None),
    ("CNRHIM", "Chart Not Received By HIM", True, None),
    ("CODMGR", "Coding Manager Review", True, None),
    ("CORONIS IR", "Coronis Internal Review", True, None),
    ("DQR", "Data Quality Review", True, None),
    ("DC DATE", "Discharge Date Incor/Miss", True, None),
    ("DCDISP", "Discharge Disposition", True, None),
    ("DUP", "Duplicate Acct/Same DoS", True, None),
    ("ER DX", "ER DX - Missing ER Diagnosis", True, ["MCBV", "MCCH", "MCHL", "MCNG", "MCOM", "MCLU", "MCWB"]),
    ("FAC5", "FAC 5-Pending Documentation", True, ["MCNG"]),
    ("FAC6", "FAC 6-Pending Documentation", True, ["MCOM"]),
    ("FAC7", "FAC 7- Pending Documentation", True, ["MCWB"]),
    ("FAC8", "FAC 8-Pending Documentation", True, ["MCLU"]),
    ("FACHIMD", "FAC HIMD Review-Pending Doc", True, None),
    ("FAC1", "Facility Specific Reas 1", True, ["MCBV"]),
    ("FAC2", "Facility Specific Reas 2", True, ["MCCH", "MCCHAMB"]),
    ("FAC3", "Facility Specific Reas 3", True, ["MCHL", "MCHLAMB"]),
    ("FAC4", "Facility Specific Reas 4", True, ["MCLU"]),
    ("HSCRVW", "HSC Review", True, None),
    ("CHGLATE", "Late Charges Pending", False, ["MCBV", "MCCH", "MCHL"]),
    ("MAR", "MAR Review", True, ["MCBV", "MCCH", "MCHL", "MCNG", "MCOM", "MCLU", "MCWB"]),
    ("DCSUMM", "Missing Discharge Summary", True, None),
    ("HP IP", "Missing History & Physical", True, None),
    ("OPNOTE", "Missing Operative Note", True, None),
    ("PATHRPT", "Pathology Report Pending", True, None),
    ("PHYSQRY", "Physician Query Outstanding", True, None),
    ("SP", "Single Path Hold", True, None),
    ("TF", "Trauma Flowsheets", True, ["MCBV", "MCCH", "MCLU", "MCWB"]),
    ("VOID", "Void Account in CAC- Other", True, None),
]

FILE_FORMATS = [
    ("UB04", "UB-04 Institutional Claim", True),
    ("837I", "837 Institutional Claim", True),
    ("AHCAIP", "State Inpatient Data Submission", True),
    ("AHCAOP", "State Ambulatory Data Submission", True),
    ("TUMREG", "Tumor Registry Extract", False),
]
