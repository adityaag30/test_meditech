"""Seed content of the ABS parameter screens and the lookup dictionaries they open."""

from __future__ import annotations

from typing import Any

# slug → (title, key label, lookup title). Lookup-only dictionaries (no screen of their own).
LOOKUP_DICTIONARIES: dict[str, tuple[str, str, str]] = {
    "registration-type": ("Registration Type Dictionary", "Registration Type", "Registration Type Lookup"),
    "location": ("MIS Location Dictionary", "Location", "Location Lookup"),
    "task-category": ("Task Category Dictionary", "Task Category", "Task Category Lookup"),
    "message-task-type": ("Message/Task Type Dictionary", "Message/Task Type", "Message/Task Type Dictionary"),
    "abs-query": ("Query Dictionary", "Query", "Query Lookup"),
    "financial-class": ("Financial Class Dictionary", "Financial Class", "Financial Classes"),
}

# (name, mnemonic) in the Registration Type Lookup's Name order.
REGISTRATION_TYPES = [
    ("Acute Non Visit", "BNVA"), ("Ambulatory Non Visit", "BNV"), ("Ambulatory Office Visit", "AMB"),
    ("Ambulatory Recurring", "AMBR"), ("BAR Non Patient", "BNP"), ("BAR Non Patient Ambulatory", "BNPA"),
    ("Clinical", "CLI"), ("Emergency", "ER"), ("Hospital Outpatient Clinic", "HOC"), ("Inpatient", "IN"),
    ("Inpatient Rehabilitation Facility", "IRF"), ("Long Term Care Hospital", "LTCH"), ("Newborn", "NB"),
    ("Observation", "INO"), ("Recurring", "RCR"), ("Referred", "REF"), ("Skilled Nursing Facility", "SNF"),
    ("Surgical Day Care", "SDC"),
]

# (name, mnemonic, type) — the Location Lookup lists Department, Inpatient and Outpatient locations.
LOCATIONS = [
    ("2 EAST TOWER MED ORTHO", "V.2ET", "Inpatient"),
    ("3 EAST TOWER MED SURG", "V.3ET", "Inpatient"),
    ("4 NORTH TOWER NORTHEAST", "V.4NTNE", "Inpatient"),
    ("4 NORTH TOWER NORTHWEST", "V.4NTNW", "Inpatient"),
    ("4 NORTH TOWER SOUTHEAST", "V.4NTSE", "Inpatient"),
    ("4 NORTH TOWER SOUTHWEST", "V.4NTSW", "Inpatient"),
    ("4 SOUTH TOWER NORTHEAST", "V.4STNE", "Inpatient"),
    ("4 SOUTH TOWER NORTHWEST", "V.4STNW", "Inpatient"),
    ("4 SOUTH TOWER SOUTHEAST", "V.4STSE", "Inpatient"),
    ("4 SOUTH TOWER SOUTHWEST", "V.4STSW", "Inpatient"),
    ("5 EAST TOWER CARDIAC", "V.5ET", "Inpatient"),
    ("5 NORTH TOWER MED TELE", "V.5NT", "Inpatient"),
    ("5 NORTH TOWER NORTHWEST", "V.5NTNW", "Inpatient"),
    ("5 SOUTH TOWER SOUTHWEST", "V.5STSW", "Inpatient"),
    ("6 SOUTH TOWER NORTHWEST", "V.6STNW", "Inpatient"),
    ("6 SOUTH TOWER SOUTHWEST", "V.6STSW", "Inpatient"),
    ("7 NORTH TOWER NORTHEAST", "V.7NTNE", "Inpatient"),
    ("7 NORTH TOWER STEP DOWN", "V.7NT", "Inpatient"),
    ("8 NORTH TOWER DIAB TELE", "V.8NT", "Inpatient"),
    ("9 NORTH TOWER WOMENS CENTER", "V.9NT", "Inpatient"),
    ("CARDIAC CATH LAB", "V.CATH", "Department"),
    ("EMERGENCY DEPARTMENT", "V.ED", "Department"),
    ("OUTPATIENT SURGERY", "V.OPS", "Outpatient"),
    ("RADIOLOGY", "V.RAD", "Department"),
    ("WOUND CARE CLINIC", "V.WCC", "Outpatient"),
]

# (name, mnemonic) in the Task Category Lookup's Name order.
TASK_CATEGORIES = [
    ("Account Representative", "ACCT REP"), ("Account Review", "ACCT RVW"), ("Assessment", "ASSESSMENT"),
    ("Bill", "BILL"), ("Charge Code", "CHG CODE"), ("Claim", "CLAIM"), ("Client", "CLIENT"), ("Coding", "CODING"),
    ("Contract", "CONTRACT"), ("Cost Estimate", "COST EST"), ("Critical Access", "CRIT ACC"),
    ("Demographic", "DEMO"), ("Guarantor", "GUARANTOR"), ("Insurance", "INSURANCE"),
    ("Management Review", "MGMT RVW"), ("Non Charge Code", "NONCHGCODE"), ("Outsource", "OUTSOURCE"),
    ("Statement", "STATEMENT"), ("Text/Email", "TEXT EMAIL"),
]

# (name, mnemonic, type, created by, source)
MESSAGE_TASK_TYPES = [
    ("Administrative Communication", "AMB.ADMINMSG", "Task", "Manual", "User-Defined"),
    ("AMB Results", "AMB.RESULTS", "Task", "System", "Standard"),
    ("Anticoag Management Task", "AMB.ANTICOAG", "Task", "Manual", "User-Defined"),
    ("Anticoag Management Task", "ANTICOAG.CLIN", "Task", "Manual", "User-Defined"),
    ("Appointment Request", "AMB.APPTREQ", "Task", "Manual", "User-Defined"),
    ("Billing", "AMB.BILLING", "Task", "Manual", "User-Defined"),
    ("Care Manager Event Task", "CM.EVENT", "Task", "System", "Standard"),
    ("CC Document", "CC.DOCUMENT", "Task", "System", "Standard"),
    ("CC Results", "CC.RESULTS", "Task", "System", "Standard"),
    ("Clinical Communication", "AMB.CLINMSG", "Task", "Manual", "User-Defined"),
    ("Consults", "AMB.CONSULTS", "Task", "Manual", "User-Defined"),
    ("COVID-19 Triage", "COVID19.TRIAGE", "Task", "Manual", "User-Defined"),
    ("E-Rx Authorization Request", "ERX.AUTHREQ", "Task", "System", "Standard"),
    ("E-Rx Cancel Rx Failure", "ERX.CANCELFAIL", "Task", "System", "Standard"),
    ("E-Rx Change Request", "ERX.CHANGEREQ", "Task", "System", "Standard"),
    ("E-Rx Failure", "ERX.FAILURE", "Task", "System", "Standard"),
    ("E-Rx Failure-Acute", "ERX.FAILACUTE", "Task", "System", "Standard"),
    ("E-Rx Refill Request", "ERX.REFILLREQ", "Task", "System", "Standard"),
    ("E-Rx Unmatched Med", "ERX.UNMATCHMED", "Task", "System", "Standard"),
    ("E-Rx Unmatched Pt", "ERX.UNMATCHPT", "Task", "System", "Standard"),
    ("Lab Follow Up", "AMB.LABFU", "Task", "Manual", "User-Defined"),
    ("Medication Refill", "AMB.MEDREFILL", "Task", "Manual", "User-Defined"),
    ("Prior Authorization", "AMB.PRIORAUTH", "Task", "Manual", "User-Defined"),
    ("Provider Query Form", "PQF", "Task", "Manual", "User-Defined"),
    ("Referral Follow Up", "AMB.REFFU", "Task", "Manual", "User-Defined"),
    ("Telephone Encounter", "AMB.PHONE", "Task", "Manual", "User-Defined"),
    ("Coding Clarification", "MSG.CODECLAR", "Message", "Manual", "User-Defined"),
    ("General Message", "MSG.GENERAL", "Message", "Manual", "User-Defined"),
    ("Patient Portal Message", "MSG.PORTAL", "Message", "System", "Standard"),
    ("Results Notification", "MSG.RESULTS", "Message", "System", "Standard"),
]

# (text, mnemonic), inserted in the Query Lookup's Text order (equal texts keep this order).
QUERIES = [
    *[("# mg/kg/day every # hours", f".AM.PIDHOA{s}") for s in ("ME", "N", "Q", "R", "T", "V", "X", "Y", "Z", "DP", "F", "HM")],
    ("# mls instilled", "B06321002BB"),
    ("# of aerosol hours", "L36311062BB"),
    ("# of Attempts", "ED.TH.IDA"),
    ("# of Attempts", "PM.TH.IDA"),
    ("# of enemas", "B06310004BB"),
    ("# of feet:", "G18015003AA"),
    ("# of mL's Used", "ED.FT.AOC"),
    ("# repetitions general exercise performed", "MS.PT.EXGENNR"),
    ("Autopsy performed", "X10411090AA"),
    ("Birth weight", "K31411059BB"),
    ("Coroner case", "X10411091AA"),
    ("Delivery date", "U75411081AA"),
    ("Delivery method", "U75411083AA"),
    ("Delivery time", "U75411082AA"),
    ("Expired in OR or post-op", "X10411093AA"),
    ("Expired within 48 hours of admission", "X10411092AA"),
    ("Gestational age at birth", "U75411063AA"),
    ("Length of labor (hours)", "U75411080AA"),
    ("Newborn 1 minute total APGAR", "U75411051AA"),
    ("Newborn 5 minute total APGAR", "U75411057AA"),
    ("Ventilator days", "R22411070AA"),
]

# Acute hospitals in the parameters' Facility list order.
PARAMETER_FACILITIES = ["MCBV", "MCCH", "MCHL", "MCNG", "MCLU", "MCWB", "MCOM"]

AGE_RANGES = [["0", "NEONA"], ["0m 29d", "PEDI"], ["13", "ADOL"], ["18", "ADULT"], ["65", "GERI"]]

DISPOSITIONS = [
    "Abduction", "Acute Care Hospital", "OP Admitted as IP this facilit", "Admitted As Inpatient",
    "Assisted Living Facility", "Against Medical Advice", "Critical Access Hospital", "Crit Acc Hosp W planned readm",
    "Cancer Ctr/Children Hospital", "CANC/CHILD HOSP W PLAN READM", "Court/Law Enforcement", "Expired",
    "Expired at Home Hospice", "Federal Health Care Facility", "Home Health Care", "Home or Self Care",
    "Hospice Facility", "Intermediate Care Facility", "Long Term Care Hospital", "Psychiatric Hospital",
    "Rehab Facility", "Skilled Nursing Facility",
]
DISPOSITION_CATEGORY = {
    "Expired": "EXP", "Expired at Home Hospice": "EXP", "Home Health Care": "HOME", "Home or Self Care": "HOME",
    "Acute Care Hospital": "OTH",
}

MAIN_VALUES: dict[str, Any] = {
    "attending_provider_display_duration": "",
    "auto_calculate_main_provider": "",
    "suppress_pre_status": True,
    "default_most_resp_provider_type": "",
    "default_admit_provider_type": "",
    "rank_sort_order": "A",
    "standard_los": "Arithmetic",
    "age_range_for_reports": "Lower Age Limit",
    "utilize_subm_correction_queue": False,
    "load_on_background_client": "",
    "worker_jobs": "",
    "workspace_threshold_mb": "",
}

QUERY_VALUES = {"apgar_1_min": "U75411051AA", "apgar_5_min": "U75411057AA", "weight": "K31411059BB"}

ECHART = [
    {"form": "Patient Abstract", "document": "Coding Summary Report", "generate_on": "Final ABS", "store_each_instance": True},
    {"form": "Service Location Detail", "document": "Service Location Detail Report", "generate_on": "Discharge", "store_each_instance": False},
]


def facility_settings(fac: str) -> dict[str, Any]:
    """General / Billing / Corr Queues values; hospitals differ in their lists, not their flags."""
    lists: dict[str, dict[str, Any]] = {
        "MCHL": {"task_types": ["AMB.ADMINMSG", "AMB.CLINMSG"], "provider_query_forms": ["PQF"],
                 "restrict_patient_classes": ["IN"]},
        "MCNG": {"include_reg_types": ["IN", "INO"], "exclude_locations": ["V.ED"], "newborn_days": "28",
                 "newborn_reg_types": ["NB"]},
        "MCLU": {"late_edit_fin_classes": [{"fin_class": "01", "unfinalize": True}, {"fin_class": "03", "unfinalize": False}],
                 "collection_note_categories": ["CODING", "CLAIM"]},
        "MCWB": {"include_reg_types": ["IN", "IRF"], "task_types": ["AMB.ADMINMSG"]},
    }
    base: dict[str, Any] = {
        "capture_birthweight": True, "use_abs_sex": True, "use_age_at_registration": True,
        "inpatient_questionnaire": "Abstracting Inpatient", "outpatient_questionnaire": "Abstracting Outpatient",
        "include_reg_types": ["IN"], "exclude_locations": [], "newborn_days": "", "newborn_reg_types": [],
        "echart_documents": ECHART if fac in ("MCBV", "MCCH", "MCHL") else ECHART[:1],
        "restrict_patient_classes": [], "late_edit_fin_classes": [], "collection_note_categories": [],
        "task_types": [], "provider_query_forms": [],
    }
    base.update(lists.get(fac, {}))
    return base


def _date(eff: str, groupers: list[tuple[str, str, str]], field_map: str = "Encoder") -> dict[str, Any]:
    return {
        "effective_date": eff, "fin_classes": [], "field_map_type": field_map, "disch_disp_map": "",
        "groupers": [{"num": n, "grouper": g, "payer": p} for n, g, p in groupers],
    }


def encoder_settings(fac: str) -> dict[str, Any]:
    """Other Vendor Encoder Parameters: APC grouping for outpatient classes, MS-DRG for inpatients."""
    apc = {"grouping_type": "APC", "grouping_source": "Other Vendor", "effective_date": "2018-07-20", "add_to_eff_dates": True}
    drg = {"grouping_type": "MS-DRG", "grouping_source": "Other Vendor", "effective_date": "2018-07-20", "add_to_eff_dates": True}
    classes = [
        {"patient_class": "CLIENT", "grouping_types": [apc], "dates": [_date("2018-07-20", [("1", "APC", "23")])]},
        {"patient_class": "ER", "grouping_types": [apc], "dates": [_date("2018-07-20", [("1", "APC", "23")])]},
        {"patient_class": "IN", "grouping_types": [drg],
         "dates": [_date("2018-07-20", [("1", "MS-DRG", "01"), ("2", "APR-DRG", "03")])]},
        {"patient_class": "INO", "grouping_types": [apc], "dates": [_date("2018-07-20", [("1", "APC", "23")])]},
        {"patient_class": "OUT", "grouping_types": [apc], "dates": [_date("2018-07-20", [("1", "APC", "23")])]},
        {"patient_class": "SDC", "grouping_types": [apc],
         "dates": [_date("2018-07-20", [("1", "APC", "23")]), _date("2024-01-01", [("1", "APC", "23"), ("2", "ASC", "23")])]},
    ]
    return {
        "interactive_encoder": "" if fac in ("MCBV", "MCCH", "MCHL") else "3M HDM",
        "patient_classes": classes if fac != "MCOM" else classes[2:3],
        "override_dates": [],
    }


STATISTIC_TYPES = ["Coder", "Facility", "Primary Location", "Patient Class", "ABS Fin Class", "Provider", "Reg Type", "Specialty"]


def toolbox_settings(fac: str) -> dict[str, Any]:
    """ABS Toolbox Parameters (Other Vendor and Statistical Desktop tabs) of one hospital."""
    return {
        "outbound_connections": ["PA ABS Transactions"], "outbound_interface": True, "hl7_version": "2.4",
        "hl7_provider_id_type": "Mnemonic", "send_for_abstract_status": "In Process and Final",
        "send_primary_code_set_only": True, "enable_final_abs_reg_event": True,
        "hdm_interface": True, "hdm_charge_interface": False, "allow_edits_final_accounts": True,
        "inbound_check_overrides": [{"check": "Account has an open case in SUR", "action": "Ignore"}],
        "read_accident_occurrence_codes": False, "read_accident_state": False, "read_condition_codes": True,
        "read_span_codes": False, "read_value_codes": True,
        "compile_statistics": True, "statistical_purge_delay": "180" if fac != "MCOM" else "365",
        "base_productivity_on": "Abstract Status", "starting_event": "In Process Status",
        "remove_hold_days": True, "remove_days_final_status": True, "statistic_types": STATISTIC_TYPES,
    }
