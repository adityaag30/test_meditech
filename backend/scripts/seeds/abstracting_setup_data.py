"""Abstracting setup dictionaries: Patient Class, Patient List Format, Product Line, Product Line
Rule, Program and Project. Facilities and staff are the fictional Marlowe Coast Health identities."""

from __future__ import annotations

from typing import Any

# slug: (title, key label, lookup title, versioned, editable, has facilities, edit controls)
ABSTRACTING_SETUP_DICTIONARIES: dict[str, tuple[str, str, str, bool, bool, bool, dict[str, Any] | None]] = {
    "patient-class": (
        "Patient Class Dictionary", "Patient Class", "Patient Class Lookup", False, False, True,
        {
            "source": "MCHEF2.T.STD",
            "actual_update": [["Default", "Always"], ["Setting", "Always"], ["Lock", ""], ["Update", ""]],
            "permit_local_entry": [["Setting", "N"], ["End Date", ""], ["Lock", ""], ["Update", ""]],
            "records": [
                ["ApcVersions", "Always", "Always", "Open", ""],
                ["ApgVersions", "Always", "Always", "Open", ""],
                ["ChargeCategories", "Always", "Always", "Open", ""],
                ["ChargeSubcategories", "Always", "Always", "Open", ""],
            ],
            "fields": [["ApcVersion", "Always", "Always", "Open", ""]],
        },
    ),
    "patient-list-format": (
        "Patient List Format Dictionary", "Patient List Format", "Patient List Format Lookup", False, False, False,
        {
            "source": "MCHEF2.T.STD",
            "actual_update": [["Default", "Always"], ["Setting", "Always"], ["Lock", ""], ["Update", ""]],
            "permit_local_entry": [["Setting", "N"], ["End Date", ""], ["Lock", ""], ["Update", ""]],
            "records": [
                ["ColMultiModInstanceMultiple", "Always", "Always", "Open", ""],
                ["ColMultiModInstanceType", "Always", "Always", "Open", ""],
                ["Column", "Always", "Always", "Open", ""],
                ["ColumnColorsZold", "Always", "Always", "Open", ""],
            ],
            "fields": [
                ["ColMultipleInstMultiple", "Always", "", "Open", ""],
                ["ColMultipleInstMultipleLabel", "Always", "", "Open", ""],
            ],
        },
    ),
    "product-line": ("Product Line Dictionary", "Product Line", "Product Line Lookup", False, False, True, None),
    "product-line-rule": (
        "Product Line Rules Dictionary", "Product Line Group", "Product Line Rules Lookup", False, False, True, None,
    ),
    "program": ("Program Dictionary", "Program", "Program Lookup", False, False, False, None),
    "project": ("Project Dictionary", "Project", "Project Lookup", False, False, True, None),
}

# Patient classes (mnemonic, name). ABS Access patient-class restrictions name these classes.
PATIENT_CLASSES: list[tuple[str, str]] = [
    ("AMB", "Ambulatory Patients"),
    ("CLIENT", "Client"),
    ("ER", "Emergency Room Patients"),
    ("IN", "Inpatients"),
    ("INO", "Observation Patients"),
    ("OUT", "Outpatients"),
    ("RCR", "Recurring Patients"),
    ("SDC", "Surgical Day Care Patients"),
]
PATIENT_CLASS_NAMES = dict(PATIENT_CLASSES)

# Acute hospitals in the order the product lists a record's facilities.
HOSPITALS = ["MCBV", "MCCH", "MCHL", "MCNG", "MCLU", "MCWB", "MCOM"]
CLINICS = ["MCCHAMB", "MCHLAMB"]

# Dx sources a patient class can keep out of the Reason for Visit Dx block, in checkbox order.
DX_SOURCES = [
    "ABS Conv", "AOM", "EDM", "OM", "ADT", "ARM", "EmrClinDoc", "RAD",
    "AMB", "CHG FWD", "EmrPatRegistry", "REG", "AMBRC", "CWS", "LAB", "SUR",
]

# Checks applied when abstracting: (check, action, field, screen, final) — "Y" marks the level.
PATIENT_CLASS_CHECKS = [
    ["1 APC Required", "Reject", "", "", "Y"],
    ["1st Reason for Visit Diagnosis", "Reject", "Y", "Y", "Y"],
    ["ABS Sex required", "Reject", "", "Y", "Y"],
    ["Abstract Coder Required", "Reject", "", "", "Y"],
    ["Abstract status required", "Reject", "Y", "Y", "Y"],
    ["ADM DX code inactive", "Reject", "Y", "Y", "Y"],
    ["ADM DX code is a descriptor", "Reject", "Y", "Y", "Y"],
]

# Coder desktop body buttons (Program Dictionary programs): (program name, hot key, label).
BODY_BUTTONS = {
    "full": [
        ["Diagnosis Data", "D", "Diagnoses"],
        ["3M Interface", "M", "Encoder"],
        ["HCPCS/CPT Data", "O", "HCPCS/CPT"],
        ["APCs, CPTs and Group Patient", "G", "APC Group"],
        ["Visit Demographics", "A", "Visit Data"],
        ["Provider Data", "P", "Provider"],
    ],
    "inpatient": [
        ["Diagnosis Data", "D", "Diagnoses"],
        ["3M Interface", "M", "Encoder"],
        ["Diagnosis and Group Patient", "G", "DRG Group"],
        ["Maternity and Stillborn Data", "T", "Maternity"],
        ["Visit Demographics", "A", "Visit Data"],
        ["Provider Data", "P", "Provider"],
    ],
    "clinic": [
        ["Diagnosis, Procedure, HCPCS and Status", "C", "All Codes"],
        ["Visit Demographics", "A", "Visit Data"],
        ["Provider Data", "P", "Provider"],
    ],
}


def patient_class_attributes(
    *, grouping: str, source: str, registration_types: list[str], body_buttons: str, code_version: str,
    effective: str, units: bool, poa: bool,
) -> dict[str, Any]:
    """Settings of one patient class, by tab (Main, Map Criteria, General Info 1/2, Screen Options,
    Code Edits & Checks)."""
    return {
        "disable_abs_events_outbound": None,
        "disable_abs_events_reg_outbound": None,
        "restricted_abstract_pa": False,
        "registration_types": registration_types,
        "abs_fin_class_primary": [],
        "abs_fin_class_non_primary": [],
        "all_clients": [],
        "all_locations": [],
        "unfinalize_late_charges": None,
        "ignore_alt_code_edits_before": "",
        "get_episode_data_from_sur": None,
        "default_admit_priority": "",
        "dft_out_disch_disposition": "",
        "dft_out_disch_date_from_reg": None,
        "default_abs_status": "None",
        "store_dft_query_values": None,
        "display_poa": poa or None,
        "present_on_registration_date": None,
        "default_poa_yes": None,
        "display_consult_from_reg": None,
        "default_med_nec_codes": None,
        "add_charge_forwarding_dx": None,
        "display_rfv_dx_block": True,
        "filter_rfv_by_dx_source": True,
        "exclude_dx_source": True,
        "excluded_dx_sources": [],
        "default_rfv_codes_to_dx": None,
        "surgeon_from_attending": None,
        "surgeon_from_first_procedure": None,
        "special_studies": "",
        "projects": [],
        "code_version_based_on": code_version,
        "code_version_dates": [[effective]],
        "ov_order_procedure_screen": "Other Vendor Order",
        "allow_charge_code_edits": True,
        "use_units_of_service": units,
        "send_revenue_only_codes": None,
        "grouping_type": grouping,
        "drg_apc_apg_source": source,
        "override_drg_source": "",
        "accept_without_apcs": grouping == "APC" or None,
        "display_ppc": False,
        "risk_model_hcc": False,
        "risk_model_rxhcc": False,
        "body_buttons": BODY_BUTTONS[body_buttons],
        "customer_defined_screen": "",
        "registration_info_questionnaire": "",
        "code_edits": [["Dx E-Code", "Ignore"], ["Dx Valid Sex", "Reject"], ["HCPCS/CPT Valid Sex", "Reject"]],
        "check_action": "Selected",
        "checks": PATIENT_CLASS_CHECKS,
        "check_effective_dates": [[c[0], "01/01/99", "", "Reject"] for c in PATIENT_CLASS_CHECKS],
    }


# (mnemonic, facilities, last edit, user, attributes)
PATIENT_CLASS_RECORDS: dict[str, tuple[list[str], str, str, dict[str, Any]]] = {
    "AMB": (CLINICS, "05/22/26 10:02", "Okafor,Renata", patient_class_attributes(
        grouping="APC", source="Other Vendor", registration_types=["Clinic"], body_buttons="clinic",
        code_version="Service Date", effective="07/20/18", units=True, poa=False)),
    "CLIENT": (HOSPITALS, "07/07/26 08:16", "Thibault,Marisol", patient_class_attributes(
        grouping="APC", source="Other Vendor", registration_types=["Referred"], body_buttons="full",
        code_version="Registration Date", effective="07/20/18", units=True, poa=False)),
    "ER": (HOSPITALS, "03/04/26 13:47", "Okafor,Renata", patient_class_attributes(
        grouping="APC", source="Other Vendor", registration_types=["Emergency"], body_buttons="full",
        code_version="Registration Date", effective="07/20/18", units=True, poa=False)),
    "IN": (HOSPITALS, "10/02/25 09:15", "Thibault,Marisol", patient_class_attributes(
        grouping="DRG", source="Other Vendor", registration_types=["Inpatient"], body_buttons="inpatient",
        code_version="Discharge Date", effective="10/01/15", units=False, poa=True)),
    "INO": (HOSPITALS, "10/02/25 09:21", "Thibault,Marisol", patient_class_attributes(
        grouping="APC", source="Other Vendor", registration_types=["Observation"], body_buttons="full",
        code_version="Registration Date", effective="07/20/18", units=True, poa=False)),
    "OUT": (HOSPITALS, "03/04/26 13:52", "Okafor,Renata", patient_class_attributes(
        grouping="APC", source="Other Vendor", registration_types=["Outpatient", "Referred"], body_buttons="full",
        code_version="Registration Date", effective="07/20/18", units=True, poa=False)),
    "RCR": (HOSPITALS, "01/12/26 15:30", "Pemberton,Delia", patient_class_attributes(
        grouping="APC", source="Other Vendor", registration_types=["Recurring"], body_buttons="full",
        code_version="Service Date", effective="07/20/18", units=True, poa=False)),
    "SDC": (HOSPITALS, "03/04/26 14:05", "Okafor,Renata", patient_class_attributes(
        grouping="APC", source="Other Vendor", registration_types=["Surgical Day Care"], body_buttons="full",
        code_version="Registration Date", effective="07/20/18", units=True, poa=False)),
}

# Patient list formats: (mnemonic, name, type, public).
PATIENT_LIST_FORMATS: list[tuple[str, str, str, str]] = [
    ("1PCSACP000", "Advanced Care Planning", "WebEhr SB", ""),
    ("1PCSBHOBS0", "BH Patient Rounding", "WebEhr SB", "No"),
    ("1PCSBHSRV1", "BH Incomplete doc", "WebEhr SB", ""),
    ("1PCSCR0001", "Cardiac Rehab", "WebEhr SB", ""),
    ("1PCSCRS", "Clinical Rehab Specialist", "WebEhr SB", ""),
    ("1PCSLINE01", "Central Lines & Ports", "WebEhr SB", ""),
    ("1PCSRNBH01", "Behavioral Health - Nurse", "WebEhr SB", ""),
    (".AMBAPPTSLOC", "AMB Appointments by Location", "Web Scheduling", ""),
    (".AMBDAB", "AMB Direct Appointment Booking", "Web Scheduling", ""),
    (".AMBLIST", "AMB List View", "Web Scheduling", ""),
    (".AMBWAIT", "AMB Waitlist", "Web Scheduling", ""),
    (".CWSDEPT", "Department Mode", "Scheduling", ""),
    (".CWSHQ", "Hold Queue (Waitlist Mode)", "CWS Hold Queue", ""),
    (".CWSPT", "Patient Mode", "Scheduling", ""),
    (".CWSWL", "Waitlist Mode", "Scheduling", ""),
    (".DATAEXCH", "Data Exchange", "HIM Data Exchange", ""),
    (".EVSTRACKER", "EVS Mgmt Tracker", "Evs Mgmt-Tracker", ""),
    (".HIM MPI", "HIM MPI", "Records", ""),
    (".HIMPORTALREQ", "HIM Portal Request", "HIM Portal Request", ""),
    (".SCAANLYST", "SCA Analyst", "HIM Analyst", ""),
    (".SCACHART", "SCA Chart", "HIM Echart", ""),
    (".SCACLOSED", "SCA Closed", "HIM Echart", ""),
    (".SCAGEN", "SCA Generic", "HIM Echart", ""),
    (".SCAHIMWRK", "SCA Him Worklist", "HIM Analyst", ""),
    (".SCAN", "Scan Worklist", "HIM Scan Folder", ""),
    (".SCANDOC", "SCA Scanned Document", "HIM Scan Document", ""),
    (".SCAOUTPUT", "SCA Output", "HIM Echart", ""),
    ("ABS.V", "ABS Visit Data", "ABS Coder", ""),
    ("AMB.DUP", "Ambulatory Duplicate Records", "Visits", ""),
    ("CM.DEF", "Care Management Default", "CMG Event", ""),
    ("PC.CAUTI", "CAUTI Monitoring", "Status Board", "No"),
    ("PC.CLM", "Central Line Monitoring", "Status Board", "No"),
    ("PC.GM", "Blood Glucose Monitoring", "Status Board", "No"),
    ("SV.AMI", "AMI Surveillance", "Status Board", "No"),
    ("W.PC.GLU", "Blood Glucose Monitoring", "WebEhr SB", ""),
    ("ZZPCSCM", "Case Management ESDP Pilot", "WebEhr SB", ""),
]

# .AMBDAB layout. Columns: [column no., column, label, sortable, rel width, style, actionable];
# multiple fields: [column no., field, label, sortable, style, actionable];
# detail rows: [detail column, detail row, label, style].
AMBDAB_LAYOUT: dict[str, Any] = {
    "type_rank": "2",
    "color_scheme": "",
    "columns": [
        ["1", "<Multiple>", "", "", "", "", ""],
        ["2", "<Multiple>", "", "", "", "", ""],
        ["3", "CWS Date/Time", "Appt Date/Time", "Yes", "", "", ""],
        ["4", "Reason For Visit", "", "", "", "", ""],
        ["5", "CWS Resources", "Resources", "Yes", "", "", ""],
        ["6", "<Multiple>", "", "", "", "", ""],
        ["7", "Portal Pre-Registration Status", "", "", "", "", ""],
    ],
    "multiple_fields": [
        ["1", "Name", "Patient Name", "Yes", "", ""],
        ["1", "Birthdate", "DOB", "Yes", "", ""],
        ["1", "Age BirthSex", "Age/Sex", "Yes", "", ""],
        ["2", "Account Number", "Account", "Yes", "", ""],
        ["2", "Medical Record Number", "MRN", "Yes", "", ""],
        ["6", "Appointment Status", "Status", "Yes", "", ""],
        ["6", "Appointment Type", "Type", "", "", ""],
    ],
    "modifiers": [],
    "sort_fields": [["Sort 1", "", "", ""], ["Sort 2", "", "", ""]],
    "detail_columns": [["1"], ["2"], ["3"]],
    "detail_rows": [
        ["1", "Account Address", "Address", ""],
        ["1", "Account City State Zip", "City State Zip", ""],
        ["1", "Phone/Type", "Phone", ""],
        ["2", "Primary Insurance", "Insurance", ""],
        ["2", "Primary Care Provider", "PCP", ""],
        ["3", "Appointment Comment", "Comment", ""],
    ],
}

# Programs (abstracting screens and interfaces): mnemonic, name, program type, view only, button text,
# [edit page source, edit page name, view page source, view page name].
PROGRAMS: list[tuple[str, str, str, bool, str, list[str]]] = [
    ("3M", "3M Interface", "Encoder", False, "Encoder", ["AbsAcct.EncoderInterface.E", "EditEncoder", "", ""]),
    ("ALL CODE", "Diagnosis, Procedure, HCPCS and Status", "All Codes", False, "All Codes",
     ["AbsAcct.AllCodesEdit.E", "EditAllCodes", "AbsAcct.AllCodesView.E", "ViewAllCodes"]),
    ("APC GROUP", "APCs, CPTs and Group Patient", "APC Group", False, "APC Group",
     ["AbsAcct.ApcGroupEdit.E", "EditApcGroup", "AbsAcct.ApcGroupView.E", "ViewApcGroup"]),
    ("APG GROUP", "APGs, CPTs and Group Patient", "APG Group", False, "APG Group",
     ["AbsAcct.ApgGroupEdit.E", "EditApgGroup", "AbsAcct.ApgGroupView.E", "ViewApgGroup"]),
    ("ATTEST", "Attestation Statement", "Attestation", False, "Attestation",
     ["AbsAcct.AttestationEdit.E", "EditAttestation", "AbsAcct.AttestationView.E", "ViewAttestation"]),
    ("CLAIM CODE", "Claim Code Information", "Claim Code", False, "Claim Code",
     ["BarAcct.Desktop.AbstractingEditReg.E", "BarAcct.EditBillingCodeOccur", "BarAcct.Desktop.Abstracting.E",
      "BarAcct.ViewClaimCode"]),
    ("COLL NOTES", "Collection Notes", "Collection Notes", True, "Notes",
     ["", "", "AbsAcct.CollectionNotesView.E", "ViewCollectionNotes"]),
    ("DIAGS", "Diagnosis Data", "Diagnosis", False, "Diagnoses",
     ["AbsAcct.DiagnosisEdit.E", "EditDiagnoses", "AbsAcct.DiagnosisView.E", "ViewDiagnoses"]),
    ("EAPG GROUP", "EAPGs, CPTs and Group Patient", "EAPG Group", False, "EAPG Group",
     ["AbsAcct.EapgGroupEdit.E", "EditEapgGroup", "AbsAcct.EapgGroupView.E", "ViewEapgGroup"]),
    ("FINANCIAL", "View Financial Screen", "Financial", True, "Financial",
     ["", "", "AbsAcct.FinancialView.E", "ViewFinancial"]),
    ("GROUPER", "Diagnosis and Group Patient", "DRG Group", False, "DRG Group",
     ["AbsAcct.DrgGroupEdit.E", "EditDrgGroup", "AbsAcct.DrgGroupView.E", "ViewDrgGroup"]),
    ("HCPCS/CPT", "HCPCS/CPT Data", "HCPCS/CPT", False, "HCPCS/CPT",
     ["AbsAcct.HcpcsEdit.E", "EditHcpcs", "AbsAcct.HcpcsView.E", "ViewHcpcs"]),
    ("MAN APC GRP", "APC Manual Group Patient", "APC Group", False, "Manual APC",
     ["AbsAcct.ApcManualEdit.E", "EditApcManual", "AbsAcct.ApcGroupView.E", "ViewApcGroup"]),
    ("MAN APG GRP", "APG Manual Group Patient", "APG Group", False, "Manual APG",
     ["AbsAcct.ApgManualEdit.E", "EditApgManual", "AbsAcct.ApgGroupView.E", "ViewApgGroup"]),
    ("MANUAL DRG", "Diagnosis and Manual DRG Data", "DRG Group", False, "Manual DRG",
     ["AbsAcct.DrgManualEdit.E", "EditDrgManual", "AbsAcct.DrgGroupView.E", "ViewDrgGroup"]),
    ("MAT/STLB", "Maternity and Stillborn Data", "Maternity", False, "Maternity",
     ["AbsAcct.MaternityEdit.E", "EditMaternity", "AbsAcct.MaternityView.E", "ViewMaternity"]),
    ("MED NEC", "View Medical Necessity Data", "Medical Necessity", True, "Med Nec",
     ["", "", "AbsAcct.MedNecView.E", "ViewMedNec"]),
    ("NUANCE", "Nuance Interface", "Encoder", False, "CAC", ["AbsAcct.CacInterface.E", "EditCac", "", ""]),
    ("OTH DX/PROC", "Other ICD9 Diagnosis, Procedure and Status", "All Codes", True, "Other Codes",
     ["", "", "AbsAcct.OtherCodesView.E", "ViewOtherCodes"]),
    ("OTHER DATA1", "Other Patient Data(CDS) 1", "Customer Defined", False, "Other Data",
     ["AbsAcct.CdsEdit.E", "EditCds1", "AbsAcct.CdsView.E", "ViewCds1"]),
    ("OTHER DATA2", "Other Patient Data(CDS) 2", "Customer Defined", False, "Other Data 2",
     ["AbsAcct.CdsEdit.E", "EditCds2", "AbsAcct.CdsView.E", "ViewCds2"]),
    ("PROVIDER", "Provider Data", "Provider", False, "Provider",
     ["AbsAcct.ProviderEdit.E", "EditProviders", "AbsAcct.ProviderView.E", "ViewProviders"]),
    ("VISIT", "Visit Demographics", "Visit Data", False, "Visit Data",
     ["AbsAcct.VisitEdit.E", "EditVisit", "AbsAcct.VisitView.E", "ViewVisit"]),
]

# Program field-map settings (empty on the standard abstracting programs).
PROGRAM_FIELD_MAP_KEYS = [
    "primary_field_map_type", "alt_field_map_type", "effective_date_data_field", "field_delimiter",
    "line_delimiter", "accounts_to_process", "checks_init_source", "field_maps_init_source", "suppress_records",
    "suppress_empty_trailing_fields", "effective_date", "require_claim_format_exception", "code_set_choices_flag",
    "char_at_field_ends", "allow_rcr_posted_bills", "chg_total_code_member", "do_not_capitalize",
]

# Projects: mnemonic, name, project CDS, last edit, user,
# queries [mnemonic, query, default, default string, default rule, editable, editable rule, required, required rule].
PROJECTS: list[tuple[str, str, str, str, str, list[list[str]]]] = [
    (
        "COD.COMM", "Coding Comments", "Coding Comments", "02/18/26 16:37", "Background Daemon",
        [
            ["1ABS0COM01", "Coding Comment:", "", "", "", "Yes", "", "No", ""],
            ["1ABS0COM02", "Query Sent to Provider:", "", "", "", "Yes", "", "No", ""],
            ["1ABS0COM03", "Query Response Date:", "", "", "", "Yes", "", "No", ""],
        ],
    ),
    (
        "IRF PAI", "IRF PAI Documentation", "IRF PAI Documentation", "12/10/25 11:28", "Okafor,Renata",
        [
            [q, text, "", "", "", "Yes", "", "No", ""]
            for q, text in [
                ("1ABS0IRF05B", "Etiologic DX Admission1:"),
                ("1ABS0IRF05C", "Etiologic DX Admission2:"),
                ("1ABS0IRF05D", "Etiologic DX Admission3:"),
                ("1ABS0IRF07B", "Etiologic DX Discharge Code(s)1:"),
                ("1ABS0IRF07C", "Etiologic DX Discharge Code(s)2:"),
                ("1ABS0IRF07D", "Etiologic DX Discharge Code(s)3:"),
            ]
        ],
    ),
]
