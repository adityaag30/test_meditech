"""Field Map Type, Field Map, MIS Patient Problem, Color Scheme and ABS Form dictionaries, plus the File
Format definitions. Field map types, map names, colour-scheme names and forms are the product's own
content as recorded; facilities and staff are the fictional Marlowe Coast Health identities."""

from __future__ import annotations

from typing import Any

# slug: (title, key label, lookup title, versioned, editable, has facilities, edit controls)
INTERFACE_DICTIONARIES: dict[str, tuple[str, str, str, bool, bool, bool, dict[str, Any] | None]] = {
    "field-map": ("Field Map Dictionary", "Map", "Field Map Lookup", False, True, False, None),
    "patient-problem": ("MIS Patient Problem Dictionary", "Problem", "Problem Lookup", False, False, False, None),
    "color-scheme": ("Color Scheme Dictionary", "Color Scheme", "Color Scheme Lookup", False, False, False, None),
    "form": ("ABS Form Dictionary", "Form", "ABS Form Lookup", False, False, True, None),
}

# (mnemonic, name, allow multiple maps per dictionary) — standard content loaded 11/20/25 10:10.
FIELD_MAP_TYPES = [
    ("Authorization", "Authorization", True),
    ("Claim Code", "Claim Code", True),
    ("Claim Field", "Claim Field", True),
    ("Claim Multiplier", "Claim Multiplier", False),
    ("Conversion", "Conversion", True),
    ("Eligibility", "Eligibility", False),
    ("Encoder", "Encoder Interface", True),
    ("Remittance", "Remittance", False),
    ("State Casemix", "State Casemix", True),
]

# Surgical-history problems of the MIS Patient Problem dictionary (mnemonic, name).
PATIENT_PROBLEMS = [
    ("IMO-PROB-49763343", "History of appendectomy"),
    ("IMO-PROB-710398", "History of cholecystectomy"),
    ("IMO-PROB-810356", "History of kidney transplant"),
    ("IMO-PROB-120387", "History of hysterectomy"),
    ("IMO-PROB-215560", "History of total knee replacement"),
    ("IMO-PROB-306642", "History of coronary artery bypass graft"),
    ("IMO-PROB-418817", "History of tonsillectomy"),
    ("IMO-PROB-527734", "History of cesarean section"),
    ("IMO-PROB-633015", "History of spinal fusion"),
    ("IMO-PROB-744298", "History of total hip replacement"),
    ("IMO-PROB-902251", "History of inguinal hernia repair"),
    ("IMO-PROB-958470", "History of cataract extraction"),
]

# (mnemonic, name, from dictionary, types, value rows, created 'MM/DD/YY HH:MM', user)
FIELD_MAPS: list[tuple[str, str, str, list[str], list[list[str]], str, str]] = [
    (
        "SURGHXMAP", "Active Problem Surgical Events", "MIS Patient Problem Dict", ["Authorization"],
        [["IMO-PROB-49763343", "4331463000"], ["IMO-PROB-710398", "236435004"], ["IMO-PROB-810356", "161665007"]],
        "12/10/25 15:44", "Lowell,Juniper",
    ),
    (
        "ADM PRI", "Admissions Priority", "ADM Admit Priority Dict", ["Claim Code"],
        [["EM", "1"], ["UR", "2"], ["EL", "3"], ["NB", "4"], ["TR", "5"]], "06/12/25 09:41", "Okafor,Renata",
    ),
    (
        "ADM SRC", "Admissions Source", "ADM Admit Source Dict", ["Claim Code"],
        [["PHY", "1"], ["CLIN", "2"], ["HOSP", "4"], ["SNF", "5"], ["ER", "7"]], "06/12/25 09:58", "Okafor,Renata",
    ),
    (
        "CL:LOC/POS", "Claims Place of Serv by Loc'n", "MIS Location Dict", ["Claim Field"],
        [["MCCH.ER", "23"], ["MCCH.OPS", "22"], ["MCBV.ER", "23"]], "07/08/25 14:20", "Thibault,Marisol",
    ),
    (
        "CL:CLIALOC", "CLIA Locations", "MIS Location Dict", ["Claim Field"],
        [["MCCH.LAB", "10D0974432"], ["MCBV.LAB", "10D0981175"]], "07/08/25 14:36", "Thibault,Marisol",
    ),
    (
        "COND CODE", "Condition Code", "ABS Condition Code Dict", ["Claim Code"],
        [["NOREV", "C1"], ["MSP", "08"], ["SAMEDAY", "40"]], "08/19/25 10:05", "Pemberton,Delia",
    ),
    ("CONV ADM PRI", "Conversion Admit Priority", "ADM Admit Priority Dict", ["Conversion"],
     [["1", "EM"], ["2", "UR"], ["3", "EL"]], "09/03/25 08:12", "Vance,Cormac"),
    ("CONV ADM SVC", "Conversion Admit Service", "ADM Service Dict", ["Conversion"],
     [["MED", "MED"], ["SUR", "SURG"], ["OBS", "OB"]], "09/03/25 08:20", "Vance,Cormac"),
    ("CONV ALLERGIES", "Conversion Allergies", "MIS Allergy Dict", ["Conversion"],
     [["PCN", "PENICILLIN"], ["SULFA", "SULFONAMIDES"]], "09/03/25 08:31", "Vance,Cormac"),
    ("CONV AUTH ST", "Conversion Auth Status", "ARM Authorization Status Dict", ["Conversion", "Authorization"],
     [["A", "APPROVED"], ["D", "DENIED"], ["P", "PENDING"]], "09/03/25 08:44", "Vance,Cormac"),
    ("CONV BD AG", "Conversion BD Agency", "BAR Bad Debt Agency Dict", ["Conversion"],
     [["01", "COASTCOLL"], ["02", "HARBORREC"]], "09/04/25 13:02", "Ashby,Noor"),
    ("CONV CHG CODE", "Conversion Charge Code", "BAR Charge Dict", ["Conversion"],
     [["0450", "ED.LEVEL3"], ["0300", "LAB.GENERAL"]], "09/04/25 13:15", "Ashby,Noor"),
    ("CONV CLMFMT", "Conversion Claim Format", "BAR Claim Format Dict", ["Conversion"],
     [["UB", "UB04"], ["837", "837I"]], "09/04/25 13:27", "Ashby,Noor"),
    ("CONV CONDITION", "Conversion Condition", "ADM Condition Dict", ["Conversion"],
     [["G", "GOOD"], ["F", "FAIR"], ["S", "SERIOUS"], ["C", "CRITICAL"]], "09/04/25 13:39", "Ashby,Noor"),
    ("CONV CONTACT TYPE", "Conversion Contact Type", "MIS Contact Type Dict", ["Conversion"],
     [["EC", "EMERGENCY"], ["NOK", "NEXT OF KIN"]], "09/05/25 10:11", "Okafor,Renata"),
    ("CONV DIS DISP", "Conversion Discharge Disp", "ADM Discharge Disposition Dict", ["Conversion"],
     [["01", "HOME"], ["03", "SNF"], ["06", "HHS"], ["20", "EXPIRED"]], "09/05/25 10:24", "Okafor,Renata"),
    ("CONV DUP INS", "Conversion Duplicate Insurance", "MIS Insurance Dict", ["Conversion"],
     [["MCR1", "MCR"], ["MCD1", "MCD"]], "09/05/25 10:40", "Okafor,Renata"),
    ("CONV EMPLOYER", "Conversion Employer", "MIS Employer Dict", ["Conversion"],
     [["SELF", "SELF EMPLOYED"], ["RET", "RETIRED"]], "09/05/25 10:52", "Okafor,Renata"),
    ("CONV EMP ST", "Conversion Employment Status", "MIS Employment Status Dict", ["Conversion"],
     [["1", "FULL TIME"], ["2", "PART TIME"], ["5", "RETIRED"]], "09/05/25 11:03", "Okafor,Renata"),
    ("CONV ETHNICITY", "Conversion Ethnicity", "MIS Ethnic Origin Dict", ["Conversion"],
     [["H", "HISPANIC"], ["N", "NOT HISPANIC"], ["U", "UNKNOWN"]], "09/05/25 11:15", "Okafor,Renata"),
    ("CONV FIN CLASS", "Conversion Financial Class", "BAR Financial Class Dict", ["Conversion"],
     [["MC", "01"], ["MD", "02"], ["SP", "99"]], "09/08/25 09:30", "Delacroix,Rafe"),
    ("CONV LANGUAGE", "Conversion Language", "MIS Language Dict", ["Conversion"],
     [["ENG", "ENGLISH"], ["SPA", "SPANISH"], ["CRE", "HAITIAN CREOLE"]], "09/08/25 09:42", "Delacroix,Rafe"),
    ("CONV MARITAL", "Conversion Marital Status", "MIS Marital Status Dict", ["Conversion"],
     [["M", "MARRIED"], ["S", "SINGLE"], ["W", "WIDOWED"]], "09/08/25 09:55", "Delacroix,Rafe"),
    ("CONV RACE", "Conversion Race", "MIS Race Dict", ["Conversion"],
     [["W", "WHITE"], ["B", "BLACK"], ["A", "ASIAN"]], "09/08/25 10:07", "Delacroix,Rafe"),
]

# Colour rules: [field, evaluate for colour, evaluate modifier, operator, value one, value two, fg, bkg].
_NAME_FLAG = ["Name", "Same Name Flag", "", "Exists", "", "", "", "Yellow"]
_TRACKER_FIELDS = ["Name", "Room", "Acuity", "Length of Stay"]
_TRACKER_RULES = [
    _NAME_FLAG,
    ["Acuity", "Triage Acuity", "", "Equals", "1", "", "White", "Red"],
    ["Acuity", "Triage Acuity", "", "Equals", "2", "", "", "Orange"],
    ["Length of Stay", "Minutes Since Arrival", "", "Greater Than", "240", "", "", "Yellow"],
]
_WEB_FIELDS = ["Name", "Name with Account Flag", "Resuscitation Status", "Registration Status/Type"]
_WEB_RULES = [
    _NAME_FLAG,
    ["Resuscitation Status", "Code Status", "", "Equals", "DNR", "", "White", "Purple"],
    ["Registration Status/Type", "Registration Status", "", "Equals", "PRE", "", "", "Green"],
]

# (mnemonic, name, type, fields, rules, last edit 'MM/DD/YY HH:MM')
COLOR_SCHEMES: list[tuple[str, str, str, list[str], list[list[str]], str]] = [
    ("1EDEMS00", "EWS Holding", "WebEhr SB", ["Name", "Early Warning Score"],
     [_NAME_FLAG, ["Early Warning Score", "EWS Total", "", "Greater Than", "6", "", "White", "Red"]], "11/20/25 10:12"),
    ("1EDMRG0001", "EDM Registration Standard", "Status Board", ["Name", "Registration Status/Type"],
     [_NAME_FLAG, ["Registration Status/Type", "Registration Status", "", "Equals", "PRE", "", "", "Green"]],
     "11/20/25 10:12"),
    ("1EDMRG0002", "EDM Registration Standard", "Status Board", ["Name", "Registration Status/Type"],
     [_NAME_FLAG, ["Registration Status/Type", "Registration Status", "", "Equals", "REG ER", "", "", "Blue"]],
     "11/20/25 10:12"),
    ("1EDNURSE", "ED Nurse Color Scheme", "Status Board", _TRACKER_FIELDS, _TRACKER_RULES, "11/20/25 10:13"),
    ("1EDNPT", "ED Nurse Public Tracker CS", "Status Board", ["Name", "Room"], [_NAME_FLAG], "11/20/25 10:13"),
    ("1EDNPT2", "ED Nurse Public Tracker CS 2", "Status Board", ["Name", "Room"], [_NAME_FLAG], "11/20/25 10:13"),
    ("1EDNT", "ED Nurse Tracker", "Status Board", _TRACKER_FIELDS, _TRACKER_RULES, "11/20/25 10:13"),
    ("1EDNT2", "ED Nurse Tracker 2", "Status Board", _TRACKER_FIELDS, _TRACKER_RULES[:3], "11/20/25 10:13"),
    ("1EDPAPT", "ED Pre-Arrival Public Tracker", "Status Board", ["Name", "Expected Arrival"],
     [["Expected Arrival", "Minutes Until Arrival", "", "Less Than", "15", "", "", "Yellow"]], "11/20/25 10:14"),
    ("1EDPAT", "ED Pre-Arrival Tracker", "Status Board", ["Name", "Expected Arrival"],
     [_NAME_FLAG, ["Expected Arrival", "Minutes Until Arrival", "", "Less Than", "15", "", "", "Yellow"]],
     "11/20/25 10:14"),
    ("1EDFSED", "ED Provider FSED Tracker", "Status Board", _TRACKER_FIELDS, _TRACKER_RULES, "11/20/25 10:14"),
    ("1EDMAIN", "ED Provider Main Tracker", "Status Board", _TRACKER_FIELDS, _TRACKER_RULES, "11/20/25 10:14"),
    ("1PCSACP01", "Advanced Care Planning", "WebEhr SB", _WEB_FIELDS, [_NAME_FLAG], "12/10/25 11:47"),
    ("1PCSCM00", "Case Management Color Scheme", "WebEhr SB", ["Name", "Discharge Barrier", "Expected Discharge"],
     [_NAME_FLAG, ["Discharge Barrier", "Barrier Count", "", "Greater Than", "0", "", "", "Orange"]],
     "12/10/25 11:52"),
    ("ED.MD", "ED Physician", "Status Board", _TRACKER_FIELDS, _TRACKER_RULES, "11/20/25 10:15"),
    ("ED.REG", "ED Registration Status Color", "Status Board", ["Registration Status/Type"],
     [["Registration Status/Type", "Registration Status", "", "Equals", "PRE ER", "", "", "Yellow"]],
     "11/20/25 10:15"),
    ("ED.RN", "ED RN Color Scheme", "Status Board", _TRACKER_FIELDS, _TRACKER_RULES, "11/20/25 10:15"),
    ("EMAIL", "Email", "Visits", ["Name", "Unread Messages"],
     [["Unread Messages", "Message Count", "", "Greater Than", "0", "", "Blue", ""]], "11/20/25 10:16"),
    ("F.BCPRH", "Breast Imaging Center", "Status Board", ["Name", "Exam Status"],
     [_NAME_FLAG, ["Exam Status", "Exam Status", "", "Equals", "READY", "", "", "Green"]], "02/14/26 09:26"),
    ("L.DEL", "Labor and Delivery Tracker", "Status Board", ["Name", "Room", "Fetal Monitoring"],
     [_NAME_FLAG, ["Fetal Monitoring", "Category", "", "Equals", "III", "", "White", "Red"]], "03/02/26 15:08"),
    ("OR.PACU", "Surgery Recovery Tracker", "Status Board", ["Name", "Phase"],
     [["Phase", "Recovery Phase", "", "Equals", "II", "", "", "Green"]], "03/02/26 15:21"),
    ("OR.PREOP", "Surgery Pre-Op Tracker", "Status Board", ["Name", "Consent"],
     [["Consent", "Consent Signed", "", "Not Exists", "", "", "", "Orange"]], "03/02/26 15:34"),
    ("OR.STAT", "Surgery Status Board", "Status Board", ["Name", "Case Status"],
     [_NAME_FLAG, ["Case Status", "Case Status", "", "Equals", "DELAYED", "", "White", "Red"]], "03/02/26 15:46"),
    ("PC.BASIC", "Basic Color Scheme", "Status Board", ["Name"], [_NAME_FLAG], "11/20/25 10:16"),
    ("PHY.SB", "Physician Status Board", "Physician SB", ["Name", "New Results"],
     [["New Results", "Abnormal Results", "", "Exists", "", "", "Red", ""]], "11/20/25 10:17"),
    ("QM.REV", "Quality Review Status", "Quality Review", ["Review Status"],
     [["Review Status", "Status", "", "Equals", "OVERDUE", "", "", "Red"]], "11/20/25 10:17"),
    ("QM.SEV", "QM Severity", "Quality Review", ["Severity"],
     [["Severity", "Severity Level", "", "Equals", "HIGH", "", "White", "Red"]], "11/20/25 10:17"),
    ("RM.INCID", "RM Incident", "RM Incident", ["Incident Type"],
     [["Incident Type", "Harm Level", "", "Greater Than", "2", "", "", "Orange"]], "11/20/25 10:18"),
    ("W.PC.BASIC", "Basic Color Scheme", "WebEhr SB", ["Name"], [_NAME_FLAG], "11/20/25 10:18"),
    ("W.PH.MD", "Web Hospitalist Physician", "Physician SB", _WEB_FIELDS, _WEB_RULES, "11/20/25 10:18"),
    ("W.PM.CM", "Web Case Management", "WebEhr SB", ["Name", "Discharge Barrier"], [_NAME_FLAG], "11/20/25 10:19"),
    ("W.PM.MD1", "Web Inpatient Physician", "WebEhr SB", _WEB_FIELDS, _WEB_RULES, "11/20/25 10:19"),
    ("W.PM.MD2", "Web Ambulatory Physician", "Physician SB", _WEB_FIELDS, _WEB_RULES[:2], "11/20/25 10:19"),
    ("W.PM.RN1", "Web Inpatient Nursing", "WebEhr SB", _WEB_FIELDS, _WEB_RULES, "11/20/25 10:19"),
]

# (mnemonic, name, last edit 'MM/DD/YY HH:MM')
ABS_FORMS = [
    ("ABS", "Patient Abstract", "12/10/25 11:28"),
    ("SCVLOC", "Service Location Detail", "12/10/25 11:31"),
]

# File Format Main tab: mnemonic → attributes.
FILE_FORMAT_ATTRIBUTES: dict[str, dict[str, Any]] = {
    "UB04": {
        "file_program": "ABS.CLAIM.UB04", "program_type": "Claim", "period_or_month": "Month",
        "num_period_month": "1", "allow_period_month_override": False, "outbox_connection": "MCH.CLAIMS.OUT",
        "max_fatal_errors": "0", "primary_field_map_type": "Claim Code", "alt_field_map_type": "Claim Field",
        "sort_fields": [["1", "Account Number"], ["2", "Discharge Date"]],
    },
    "837I": {
        "file_program": "ABS.CLAIM.837I", "program_type": "Claim", "period_or_month": "Month",
        "num_period_month": "1", "allow_period_month_override": False, "outbox_connection": "MCH.837.OUT",
        "max_fatal_errors": "0", "primary_field_map_type": "Claim Code", "alt_field_map_type": "Claim Field",
        "sort_fields": [["1", "Patient Name"], ["2", "Account Number"]],
    },
    "AHCAIP": {
        "file_program": "ABS.STATE.IP", "program_type": "State Submission", "period_or_month": "Period",
        "num_period_month": "3", "allow_period_month_override": True, "outbox_connection": "MCH.STATE.SUBMIT",
        "max_fatal_errors": "25", "primary_field_map_type": "State Casemix", "alt_field_map_type": "Claim Code",
        "sort_fields": [["1", "Facility"], ["2", "Discharge Date"], ["3", "Account Number"]],
    },
    "AHCAOP": {
        "file_program": "ABS.STATE.OP", "program_type": "State Submission", "period_or_month": "Period",
        "num_period_month": "3", "allow_period_month_override": True, "outbox_connection": "MCH.STATE.SUBMIT",
        "max_fatal_errors": "25", "primary_field_map_type": "State Casemix", "alt_field_map_type": "Claim Code",
        "sort_fields": [["1", "Facility"], ["2", "Service Date"], ["3", "Account Number"]],
    },
    "TUMREG": {
        "file_program": "ABS.TUMOR.EXTRACT", "program_type": "Registry Extract", "period_or_month": "Month",
        "num_period_month": "1", "allow_period_month_override": False, "outbox_connection": "",
        "max_fatal_errors": "10", "primary_field_map_type": "Conversion", "alt_field_map_type": "",
        "sort_fields": [["1", "Medical Record Number"]],
    },
}
