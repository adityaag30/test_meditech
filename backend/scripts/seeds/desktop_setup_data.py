"""Abstracting desktop setup dictionaries: Readmission, Referral Source, Special Study, Submission
Schedule, ABS User Preferences, ABS Worklist Group, ABS Worklist and Custom Output. Staff are the
fictional Marlowe Coast Health identities."""

from __future__ import annotations

from typing import Any

# slug: (title, key label, lookup title, versioned, editable, has facilities, edit controls)
DESKTOP_SETUP_DICTIONARIES: dict[str, tuple[str, str, str, bool, bool, bool, dict[str, Any] | None]] = {
    "readmission": ("Readmission Dictionary", "Readmission", "Readmission Lookup", False, False, False, None),
    "referral-source": (
        "Referral Source Dictionary", "Referral Source", "Referral Source Lookup", False, False, False, None,
    ),
    "special-study": ("Special Study Dictionary", "Special Study", "Special Study Lookup", False, False, True, None),
    "submission-schedule": (
        "Submission Schedule Dictionary", "Schedule", "Submission Schedule Lookup", False, False, False, None,
    ),
    "user-preferences": ("ABS User Preferences Dictionary", "User", "Person Lookup", False, True, False, None),
    "worklist-group": ("ABS Worklist Group Dictionary", "Worklist Group", "Worklist Group Lookup", False, False, False, None),
    "worklist": ("ABS Worklist Dictionary", "Worklist", "ABS Worklist Lookup", False, False, False, None),
    "custom-output": ("Custom Output Dictionary", "Custom Output", "Custom Output Lookup", False, False, False, None),
}

# Dictionaries this site has not set up yet (their lookups list no entries).
EMPTY_DICTIONARIES = ["readmission", "special-study", "submission-schedule", "custom-output"]

# Referral Source entries (mnemonic, name, active, created 'MM/DD/YY HH:MM').
REFERRAL_SOURCES: list[tuple[str, str, bool, str]] = [
    ("CLINIC", "Clinic Referral", True, "12/10/25 13:05"),
    ("COURT", "Court/Law Enforcement", True, "12/10/25 13:05"),
    ("ED", "Emergency Department", True, "12/10/25 13:06"),
    ("HMO", "HMO Referral", False, "12/10/25 13:06"),
    ("NONHC", "Non-Health Care Facility Point of Origin", True, "12/10/25 13:07"),
    ("PHYS", "Physician Referral", True, "12/10/25 13:07"),
    ("SELF", "Self Referral", True, "12/10/25 13:08"),
    ("SNF", "Transfer From a Skilled Nursing Facility", True, "12/10/25 13:08"),
    ("TRANHOSP", "Transfer From a Hospital", True, "12/10/25 13:09"),
    ("TRANOTH", "Transfer From Another Health Care Facility", True, "01/06/26 09:22"),
    ("UNKNOWN", "Information Not Available", True, "01/06/26 09:23"),
]

STANDARD_LOAD = "11/20/25 10:10"

# (mnemonic, name, source, criteria type, auto compile, generate file number, coder desktop, submission file desktop)
WORKLISTS: list[tuple[str, str, str, str, bool, bool, bool, bool]] = [
    (".ACCT CHCKS", "Account Checks", "Standard", "None", True, False, True, True),
    (".CANCEL ACCT", "Cancelled", "Standard", "None", True, False, True, False),
    (".CHECK ERROR LIST", "Check Errors List", "Standard", "None", True, False, True, True),
    (".CORRECTION", "Correction", "Standard", "None", True, False, False, True),
    (".HCPCS DISCR", "HCPCS Discrepancy", "Standard", "None", True, False, True, False),
    (".IGNORED/LATE EDITS", "Ignored/Late Edits", "Standard", "None", True, False, False, True),
    (".LIST FORMS QUEUE", "List Accounts on Forms Queue", "Standard", "None", True, False, True, True),
    (".MAN LIST", "Manual List", "Standard", "None", False, False, True, True),
    (".PAT LIST CRIT", "Patient List Criteria", "Standard", "None", False, False, True, False),
    (".RCR REVIEW", "RCR Review Flag", "Standard", "None", True, False, True, True),
    (".RECENTLY ACC", "Recently Accessed", "Standard", "None", False, False, True, True),
    (".SAVED WKLST", "Saved Worklist", "Standard", "None", False, False, True, True),
    (".SCA CODING", "SCA Coding", "Standard", "None", True, False, True, False),
    (".SCA PREVIEW", "SCA Coding Preview", "Standard", "None", True, False, True, False),
    (".SEL FILE", "Selection File", "Standard", "None", False, True, True, True),
    (".UNDEFINED ACCT", "Undefined Accounts", "Standard", "None", True, False, True, True),
    ("AMB.PATLIST", "Patient List - Amb Audit", "User-Defined", "Standard", True, True, True, False),
    ("DIVEST.ED", "Coding ED Queue", "User-Defined", "Standard", True, True, True, False),
    ("DIVEST.HOLD", "Coding Holds Worklist", "User-Defined", "Standard", True, False, True, False),
    ("DIVEST.IN", "Coding Inpatient Queue", "User-Defined", "Standard", True, True, True, False),
]

# Worklists created by the site (User-Defined): (mnemonic, created, user).
USER_DEFINED_CREATED = {
    "AMB.PATLIST": ("02/17/26 09:42", "Okafor,Renata"),
    "DIVEST.ED": ("01/08/26 13:25", "Thibault,Marisol"),
    "DIVEST.HOLD": ("01/08/26 13:31", "Thibault,Marisol"),
    "DIVEST.IN": ("01/08/26 13:18", "Thibault,Marisol"),
}

# Worklist groups of the Coder Desktop home tree, with their worklists in tree order.
WORKLIST_GROUPS: list[tuple[str, str, str, list[str]]] = [
    (".DAILY", "Daily Worklists", "12/10/25 11:24", [".CANCEL ACCT", ".HCPCS DISCR"]),
    (
        ".GENERAL",
        "General Worklists",
        "12/10/25 11:28",
        [
            ".LIST FORMS QUEUE",
            ".MAN LIST",
            ".PAT LIST CRIT",
            ".RECENTLY ACC",
            ".SAVED WKLST",
            ".SEL FILE",
            ".UNDEFINED ACCT",
            ".CHECK ERROR LIST",
            ".RCR REVIEW",
        ],
    ),
    (".MYSAVED", "My Saved Worklists", "12/10/25 11:31", []),
]

# Staff with ABS User Preferences records: (staff name, created).
USER_PREFERENCES: list[tuple[str, str]] = [
    ("Bramwell,Hollis", "12/10/25 11:40"),
    ("Lowell,Juniper", "12/10/25 11:42"),
    ("Okafor,Renata", "01/06/26 08:15"),
    ("Thibault,Marisol", "01/06/26 08:19"),
    ("Pemberton,Delia", "03/02/26 10:05"),
    ("Vance,Cormac", "03/02/26 10:07"),
    ("Ashby,Noor", "05/11/26 14:22"),
    ("Delacroix,Rafe", "06/23/26 09:51"),
    ("Ackland,Marisela", "07/14/26 10:26"),
]
