"""Seed content of the risk-adjustment and wage-area dictionaries: HCC/RxHCC Version, CMS-HCC (V28),
RxHCC (V08), ICD Diagnosis Mapping to HCC, MSA/CBSA Code; plus the abstracting code-edit definitions.
Category numbers, names and hierarchies follow the public CMS model software; CBSA codes and titles
follow the OMB delineation used by the IPPS wage index."""

from __future__ import annotations

from datetime import date

# slug: (title, key label, lookup title, versioned, editable, has facilities, edit controls)
RISK_ADJUSTMENT_DICTIONARIES = {
    "hcc-rxhcc-version": (
        "HCC/RxHCC Version Dictionary", "HCC/RxHCC Version", "HCC/RxHCC Version Lookup", False, False, False, None,
    ),
    "hcc": (
        "Hierarchical Condition Category (CMS-HCC) Dictionary", "Hierarchical Condition Category (CMS-HCC)",
        "Hierarchical Condition Category (CMS-HCC) Lookup", True, False, False, None,
    ),
    "rxhcc": (
        "Drug Hierarchical Condition Category Dictionary", "Drug Hierarchical Condition Category",
        "Drug Hierarchical Condition Category Lookup", True, False, False, None,
    ),
    "icd-hcc-mapping": (
        "ICD Diagnosis Mapping to Hierarchical Condition Category Dictionary", "ICD Diagnosis",
        "ICD Diagnosis Lookup", True, False, False, None,
    ),
    "msa-cbsa": ("MSA/CBSA Code Dictionary", "MSA/CBSA Code", "MSA/CBSA Code Lookup", False, False, False, None),
}

RISK_ADJUSTMENT_VERSION_DICTIONARIES = {
    "hcc": "hcc-rxhcc-version",
    "rxhcc": "hcc-rxhcc-version",
    "icd-hcc-mapping": "hcc-rxhcc-version",
}

RISK_ADJUSTMENT_NUMERIC_KEYS = {"hcc", "rxhcc"}

# Payment-year model releases: (mnemonic, name, effective date, CMS-HCC model version, load stamp).
HCC_VERSIONS = [
    ("2024", "2024 CMS-HCC V28 / RxHCC V08", date(2024, 1, 1), "V28", "12/10/25 13:02"),
    ("2025", "2025 CMS-HCC V28 / RxHCC V08", date(2025, 1, 1), "V28", "12/10/25 13:02"),
    ("2026", "2026 CMS-HCC V28 / RxHCC V08", date(2026, 1, 1), "V28", "12/17/25 12:44"),
]

# CMS-HCC V28: (HCC, label, (community non-dual aged, community non-dual disabled, institutional)).
CMS_HCCS = [
    ("1", "HIV/AIDS", ("0.186", "0.410", "0.792")),
    ("17", "Cancer Metastatic to Lung, Liver, Brain, and Other Organs; Acute Myeloid Leukemia Except Promyelocytic",
     ("4.209", "3.776", "1.700")),
    ("18", "Cancer Metastatic to Bone, Other and Unspecified Metastatic Cancer; Acute Leukemia Except Myeloid",
     ("2.341", "2.348", "1.040")),
    ("19", "Myelodysplastic Syndromes, Multiple Myeloma, and Other Cancers", ("1.968", "2.059", "0.874")),
    ("20", "Lung and Other Severe Cancers", ("1.136", "1.217", "0.672")),
    ("21", "Lymphoma and Other Cancers", ("0.671", "0.733", "0.448")),
    ("22", "Bladder, Colorectal, and Other Cancers", ("0.363", "0.396", "0.236")),
    ("23", "Prostate, Breast, and Other Cancers and Tumors", ("0.186", "0.198", "0.134")),
    ("35", "Pancreas Transplant Status", ("0.711", "1.084", "0.583")),
    ("36", "Diabetes with Severe Acute Complications", ("0.166", "0.150", "0.350")),
    ("37", "Diabetes with Chronic Complications", ("0.166", "0.150", "0.350")),
    ("38", "Diabetes with Glycemic, Unspecified, or No Complications", ("0.166", "0.150", "0.350")),
    ("48", "Morbid Obesity", ("0.186", "0.256", "0.326")),
    ("221", "Heart Transplant Status/Complications", ("1.333", "1.540", "1.115")),
    ("222", "End-Stage Heart Failure", ("1.024", "1.165", "0.676")),
    ("223", "Heart Failure with Heart Assist Device/Artificial Heart", ("1.024", "1.165", "0.676")),
    ("224", "Acute on Chronic Heart Failure", ("0.410", "0.507", "0.192")),
    ("225", "Acute Heart Failure (Excludes Acute on Chronic)", ("0.410", "0.507", "0.192")),
    ("226", "Heart Failure, Except End-Stage and Acute", ("0.360", "0.403", "0.192")),
    ("227", "Cardiomyopathy/Myocarditis", ("0.360", "0.403", "0.192")),
]
CMS_HCC_FACTORS = ["Community, NonDual, Aged", "Community, NonDual, Disabled", "Institutional"]

# RxHCC V08: (RxHCC, label, (community non-low-income aged, community low-income aged, institutional)).
RX_HCCS = [
    ("1", "HIV/AIDS", ("2.204", "2.610", "1.385")),
    ("15", "Chronic Myeloid Leukemia", ("3.017", "3.522", "2.041")),
    ("16", "Multiple Myeloma and Other Neoplastic Disorders", ("1.164", "1.379", "0.732")),
    ("17", "Secondary Cancers of Bone, Lung, Brain, and Other Specified Sites; Liver Cancer", ("0.551", "0.629", "0.311")),
    ("18", "Lung, Kidney, and Other Cancers", ("0.263", "0.298", "0.155")),
    ("19", "Breast and Other Cancers and Tumors", ("0.152", "0.161", "0.086")),
    ("30", "Diabetes with Complications", ("0.334", "0.398", "0.216")),
    ("31", "Diabetes without Complication", ("0.219", "0.271", "0.151")),
    ("43", "Morbid Obesity", ("0.093", "0.105", "0.044")),
    ("45", "Disorders of Lipoid Metabolism", ("0.098", "0.112", "0.051")),
    ("186", "Heart Failure", ("0.158", "0.196", "0.081")),
    ("187", "Hypertension", ("0.127", "0.146", "0.057")),
]
RX_HCC_FACTORS = ["Community, Non-Low Income, Age>=65", "Community, Low Income, Age>=65", "Institutional"]

# Hierarchies: a parent category drops each of its child categories.
CMS_HCC_HIERARCHY = {
    "17": ["18", "19", "20", "21", "22", "23"],
    "18": ["19", "20", "21", "22", "23"],
    "19": ["20", "21", "22", "23"],
    "20": ["21", "22", "23"],
    "21": ["22", "23"],
    "22": ["23"],
    "35": ["36", "37", "38"],
    "36": ["37", "38"],
    "37": ["38"],
    "221": ["222", "223", "224", "225", "226", "227"],
    "222": ["223", "224", "225", "226", "227"],
    "223": ["224", "225", "226", "227"],
    "224": ["225", "226", "227"],
    "225": ["226", "227"],
    "226": ["227"],
}
RX_HCC_HIERARCHY = {
    "15": ["16", "17", "18", "19"],
    "16": ["17", "18", "19"],
    "17": ["18", "19"],
    "18": ["19"],
    "30": ["31"],
    "186": ["187"],
}

# ICD-10-CM code → (CMS-HCC categories, RxHCC categories, effective thru date or None).
ICD_HCC_MAPPINGS = [
    ("B20", "Human immunodeficiency virus [HIV] disease", ["1"], ["1"]),
    ("C34.90", "Malignant neoplasm of unspecified part of unspecified bronchus or lung", ["20"], ["18"]),
    ("C50.911", "Malignant neoplasm of unspecified site of right female breast", ["23"], ["19"]),
    ("C61", "Malignant neoplasm of prostate", ["23"], ["19"]),
    ("C78.7", "Secondary malignant neoplasm of liver and intrahepatic bile duct", ["17"], ["17"]),
    ("C90.00", "Multiple myeloma not having achieved remission", ["19"], ["16"]),
    ("E11.10", "Type 2 diabetes mellitus with ketoacidosis without coma", ["36"], ["30"]),
    ("E11.22", "Type 2 diabetes mellitus with diabetic chronic kidney disease", ["37"], ["30"]),
    ("E11.65", "Type 2 diabetes mellitus with hyperglycemia", ["38"], ["30"]),
    ("E11.9", "Type 2 diabetes mellitus without complications", ["38"], ["31"]),
    ("E66.01", "Morbid (severe) obesity due to excess calories", ["48"], ["43"]),
    ("E78.5", "Hyperlipidemia, unspecified", [], ["45"]),
    ("I10", "Essential (primary) hypertension", [], ["187"]),
    ("I11.0", "Hypertensive heart disease with heart failure", ["226"], ["186"]),
    ("I42.0", "Dilated cardiomyopathy", ["227"], ["186"]),
    ("I50.21", "Acute systolic (congestive) heart failure", ["225"], ["186"]),
    ("I50.22", "Chronic systolic (congestive) heart failure", ["226"], ["186"]),
    ("I50.23", "Acute on chronic systolic (congestive) heart failure", ["224"], ["186"]),
    ("I50.84", "End stage heart failure", ["222"], ["186"]),
    ("Z94.1", "Heart transplant status", ["221"], []),
    ("Z94.83", "Pancreas transplant status", ["35"], []),
]

# Wage index years (federal fiscal year start) and the CBSAs of the Marlowe Coast service area.
WAGE_INDEX_YEARS = ["10/01/23", "10/01/24", "10/01/25"]
# (CBSA, title, FY2024 wage index); later years apply the yearly change in WAGE_INDEX_TREND.
CBSAS = [
    ("10180", "Abilene, TX", 0.8133),
    ("12060", "Atlanta-Sandy Springs-Roswell, GA", 0.9764),
    ("12420", "Austin-Round Rock-San Marcos, TX", 0.9532),
    ("14454", "Boston, MA", 1.3248),
    ("15980", "Cape Coral-Fort Myers, FL", 0.8615),
    ("16984", "Chicago-Naperville-Schaumburg, IL", 1.0473),
    ("19124", "Dallas-Plano-Irving, TX", 0.9849),
    ("19660", "Deltona-Daytona Beach-Ormond Beach, FL", 0.8338),
    ("22744", "Fort Lauderdale-Pompano Beach-Sunrise, FL", 0.9762),
    ("23540", "Gainesville, FL", 0.9124),
    ("26420", "Houston-Pasadena-The Woodlands, TX", 0.9709),
    ("27260", "Jacksonville, FL", 0.8907),
    ("29460", "Lakeland-Winter Haven, FL", 0.8296),
    ("31084", "Los Angeles-Long Beach-Glendale, CA", 1.3536),
    ("33124", "Miami-Miami Beach-Kendall, FL", 1.0068),
    ("34980", "Nashville-Davidson--Murfreesboro--Franklin, TN", 0.9147),
    ("35614", "New York-Jersey City-White Plains, NY-NJ", 1.3304),
    ("35840", "North Port-Bradenton-Sarasota, FL", 0.8892),
    ("36100", "Ocala, FL", 0.8102),
    ("36740", "Orlando-Kissimmee-Sanford, FL", 0.9101),
    ("37340", "Palm Bay-Melbourne-Titusville, FL", 0.8789),
    ("37860", "Pensacola-Ferry Pass-Brent, FL", 0.7894),
    ("38060", "Phoenix-Mesa-Chandler, AZ", 1.0153),
    ("38940", "Port St. Lucie, FL", 0.9254),
    ("40060", "Richmond, VA", 0.9416),
    ("41700", "San Antonio-New Braunfels, TX", 0.8786),
    ("41740", "San Diego-Chula Vista-Carlsbad, CA", 1.2416),
    ("45220", "Tallahassee, FL", 0.8344),
    ("45300", "Tampa-St. Petersburg-Clearwater, FL", 0.8810),
    ("48424", "West Palm Beach-Boca Raton-Boynton Beach, FL", 0.9378),
]
WAGE_INDEX_TREND = [0.0, 0.0117, 0.0094]

# Abstracting code edits: mnemonic → (code type, criteria type, warning message).
CODE_EDIT_DETAILS = {
    "CPT EFF DATE": ("HCPCS/CPT", "Date", "Code is not effective for the service date."),
    "CPT NON COVERED": ("HCPCS/CPT", "Yes/No", "Code is a non-covered procedure."),
    "CPT OUT OF SCOPE": ("HCPCS/CPT", "Yes/No", "Code is an out of scope procedure."),  # @csync-ignore product code-edit warning text
    "CPT QUEST COVERAGE": ("HCPCS/CPT", "Yes/No", "Code has questionable coverage."),
    "CPT SEX": ("HCPCS/CPT", "Sex", "Code is not valid for the patient's sex."),
    "CPT UNLISTED": ("HCPCS/CPT", "Yes/No", "Code is an unlisted procedure."),
    "DX AGE MAX": ("ICD Diagnosis", "Age", "Patient is older than the maximum age for this diagnosis."),
    "DX AGE MIN": ("ICD Diagnosis", "Age", "Patient is younger than the minimum age for this diagnosis."),
    "DX E CODE": ("ICD Diagnosis", "Yes/No", "External cause code cannot be the principal diagnosis."),
    "DX SEX": ("ICD Diagnosis", "Sex", "Diagnosis is not valid for the patient's sex."),
    "DX UNSPECIFIED": ("ICD Diagnosis", "Yes/No", "Diagnosis code is unspecified."),
    "OR PROC NON SPECIFIC": ("ICD Procedure", "Yes/No", "Operating room procedure is non-specific."),
    "PRIN DX MANIFEST": ("ICD Diagnosis", "Yes/No", "Manifestation code cannot be the principal diagnosis."),
    "PRIN DX NON SPECIFIC": ("ICD Diagnosis", "Yes/No", "Principal diagnosis is non-specific."),
    "PRIN DX QUEST ADM": ("ICD Diagnosis", "Yes/No", "Principal diagnosis is a questionable admission."),
    "PRIN DX REQ SEC": ("ICD Diagnosis", "Yes/No", "Principal diagnosis requires a secondary diagnosis."),
    "PRIN DX UNACCEPTABLE": ("ICD Diagnosis", "Yes/No", "Diagnosis is unacceptable as the principal diagnosis."),
    "PROC ACCEPT W/2ND DX": ("ICD Procedure", "Yes/No", "Procedure is acceptable only with a secondary diagnosis."),
    "PROC AGE MAX": ("ICD Procedure", "Age", "Patient is older than the maximum age for this procedure."),
    "PROC AGE MIN": ("ICD Procedure", "Age", "Patient is younger than the minimum age for this procedure."),
}

# ICD procedure code edits (code-edit dictionary, category PROC).
PROCEDURE_CODE_EDITS = [
    ("OR PROC NON SPECIFIC", "Non Specific OR Procedure"),
    ("PROC ACCEPT W/2ND DX", "Procedure Acceptable Admit w/secondary Dx"),
    ("PROC AGE MAX", "Procedure Maximum Age"),
    ("PROC AGE MIN", "Procedure Minimum Age"),
]


def code_edit_attributes(mnemonic: str) -> dict[str, str | list[str]]:
    code_type, criteria, message = CODE_EDIT_DETAILS[mnemonic]
    return {"code_type": code_type, "criteria_type": criteria, "warning_message": [message]}
