"""Seed content of the DRG dictionaries: ABS financial classes, MS-DRG cost weights / LOS,
DRG reimbursement rates, groupers, grouper versions and Non-CMS DRGs.

MS-DRG codes and names are the public CMS grouper's; relative weights and lengths of stay are
the published FY 2025 magnitudes (DRG 001 values as the record screen shows them).
"""

from __future__ import annotations

# ABS financial classes (mnemonic, name), as the ABS Financial Class Lookup lists them.
ABS_FINANCIAL_CLASSES = [
    ("01", "Medicare PPS"),
    ("02", "Medicare DPU"),
    ("03", "Medicaid"),
    ("04", "Workers Compensation"),
    ("05", "Commercial"),
    ("06", "Champus"),
    ("07", "HMO"),
    ("08", "PPO"),
    ("09", "Managed Care Medicaid"),
    ("10", "Federal"),
    ("11", "State Non Medicaid and Local"),
    ("12", "Managed Care Medicare"),
    ("13", "Blue Cross Cost Based"),
    ("14", "Other"),
    ("15", "Charity"),
    ("16", "Capitation"),
    ("98", "Industrial"),
    ("99", "Self Pay"),
]

# MS-DRG (code, name, relative weight, arithmetic mean LOS, geometric mean LOS) at 10/01/24.
MS_DRGS = [
    ("001", "HEART TRANSPLANT OR IMPLANT OF HEART ASSIST SYSTEM WITH MCC", 28.1664, 38.5, 28.5),
    ("002", "HEART TRANSPLANT OR IMPLANT OF HEART ASSIST SYSTEM WITHOUT MCC", 14.3196, 17.9, 13.6),
    ("003", "ECMO OR TRACHEOSTOMY WITH MV >96 HOURS OR PRINCIPAL DIAGNOSIS EXCEPT FACE, MOUTH AND NECK WITH MAJOR O.R. PROCEDURES", 17.5383, 31.8, 26.4),
    ("004", "TRACHEOSTOMY WITH MV >96 HOURS OR PRINCIPAL DIAGNOSIS EXCEPT FACE, MOUTH AND NECK WITHOUT MAJOR O.R. PROCEDURES", 10.8722, 23.6, 20.1),
    ("005", "LIVER TRANSPLANT WITH MCC OR INTESTINAL TRANSPLANT", 10.4231, 15.8, 11.1),
    ("006", "LIVER TRANSPLANT WITHOUT MCC", 4.6402, 7.4, 6.4),
    ("007", "LUNG TRANSPLANT", 11.8549, 18.6, 14.3),
    ("008", "SIMULTANEOUS PANCREAS AND KIDNEY TRANSPLANT", 5.5891, 9.6, 7.9),
    ("010", "PANCREAS TRANSPLANT", 4.2337, 8.4, 7.3),
    ("011", "TRACHEOSTOMY FOR FACE, MOUTH AND NECK DIAGNOSES OR LARYNGECTOMY WITH MCC", 4.9921, 12.3, 10.2),
    ("012", "TRACHEOSTOMY FOR FACE, MOUTH AND NECK DIAGNOSES OR LARYNGECTOMY WITH CC", 3.6327, 8.7, 7.4),
    ("013", "TRACHEOSTOMY FOR FACE, MOUTH AND NECK DIAGNOSES OR LARYNGECTOMY WITHOUT CC/MCC", 2.6915, 5.6, 4.9),
    ("014", "ALLOGENEIC BONE MARROW TRANSPLANT", 10.6352, 28.4, 24.6),
    ("016", "AUTOLOGOUS BONE MARROW TRANSPLANT WITH CC/MCC OR T-CELL IMMUNOTHERAPY", 6.3047, 17.2, 15.8),
    ("017", "AUTOLOGOUS BONE MARROW TRANSPLANT WITHOUT CC/MCC", 3.9764, 11.9, 11.3),
    ("018", "CHIMERIC ANTIGEN RECEPTOR (CAR) T-CELL AND OTHER IMMUNOTHERAPIES", 38.1427, 16.4, 11.6),
    ("019", "SIMULTANEOUS PANCREAS AND KIDNEY TRANSPLANT WITH HEMODIALYSIS", 6.9010, 11.2, 9.3),
    ("020", "INTRACRANIAL VASCULAR PROCEDURES WITH PRINCIPAL DIAGNOSIS HEMORRHAGE WITH MCC", 9.2178, 16.9, 14.4),
    ("021", "INTRACRANIAL VASCULAR PROCEDURES WITH PRINCIPAL DIAGNOSIS HEMORRHAGE WITH CC", 7.0241, 13.6, 11.9),
    ("022", "INTRACRANIAL VASCULAR PROCEDURES WITH PRINCIPAL DIAGNOSIS HEMORRHAGE WITHOUT CC/MCC", 4.6911, 7.2, 5.9),
    ("023", "CRANIOTOMY WITH MAJOR DEVICE IMPLANT OR ACUTE COMPLEX CNS PRINCIPAL DIAGNOSIS WITH MCC OR CHEMOTHERAPY IMPLANT OR EPILEPSY WITH NEUROSTIMULATOR", 5.4613, 10.4, 7.9),
    ("024", "CRANIOTOMY WITH MAJOR DEVICE IMPLANT OR ACUTE COMPLEX CNS PRINCIPAL DIAGNOSIS WITHOUT MCC", 3.8442, 5.3, 3.8),
    ("025", "CRANIOTOMY AND ENDOVASCULAR INTRACRANIAL PROCEDURES WITH MCC", 4.3796, 8.6, 6.7),
    ("026", "CRANIOTOMY AND ENDOVASCULAR INTRACRANIAL PROCEDURES WITH CC", 3.0402, 5.2, 3.9),
    ("027", "CRANIOTOMY AND ENDOVASCULAR INTRACRANIAL PROCEDURES WITHOUT CC/MCC", 2.4013, 2.6, 1.9),
    ("193", "SIMPLE PNEUMONIA AND PLEURISY WITH MCC", 1.3156, 5.2, 4.2),
    ("291", "HEART FAILURE AND SHOCK WITH MCC", 1.3373, 5.0, 4.0),
    ("392", "ESOPHAGITIS, GASTROENTERITIS AND MISCELLANEOUS DIGESTIVE DISORDERS WITHOUT MCC", 0.7480, 3.0, 2.4),
    ("470", "MAJOR HIP AND KNEE JOINT REPLACEMENT OR REATTACHMENT OF LOWER EXTREMITY WITHOUT MCC", 1.9100, 2.2, 1.9),
    ("690", "KIDNEY AND URINARY TRACT INFECTIONS WITHOUT MCC", 0.7903, 3.3, 2.8),
    ("795", "NORMAL NEWBORN", 0.1766, 3.1, 3.0),
    ("807", "VAGINAL DELIVERY WITHOUT STERILIZATION OR D&C WITHOUT CC/MCC", 0.6253, 2.2, 2.1),
    ("871", "SEPTICEMIA OR SEVERE SEPSIS WITHOUT MV >96 HOURS WITH MCC", 1.9826, 6.3, 4.9),
    ("872", "SEPTICEMIA OR SEVERE SEPSIS WITHOUT MV >96 HOURS WITHOUT MCC", 1.0278, 4.0, 3.4),
    ("945", "REHABILITATION WITH CC/MCC", 1.3842, 9.5, 8.3),
]

# DRGs a grouper version does not have (019 was created in version 40).
DRG_ADDED_IN = {"019": 40}

# Effective dates of the ABS-class cost-weight rows, oldest first, and the relative-weight /
# LOS factor of each against the 10/01/24 values.
COST_WEIGHT_DATES = [
    ("20221001", 0.9821, 1.031),
    ("20230401", 0.9993, 1.021),
    ("20231001", 0.9621, 1.042),
    ("20240401", 0.9774, 1.015),
    ("20241001", 1.0, 1.0),
]
# Rows of the national standard tables loaded with 43.1: (class, date, weight factor, LOS factor).
STANDARD_ROWS = [("STANDARD", "20260401", 0.9949, 0.94), ("STD.LTC", "20260401", 0.4412, 0.71)]

# DRG 001 values exactly as the record screen shows them (weight, arithmetic LOS, geometric LOS).
DRG_001_VALUES = {
    "20221001": ("27.6612", "39.7", "29.4"),
    "20230401": ("28.1461", "39.3", "29.9"),
    "20231001": ("27.0986", "40.1", "30.3"),
    "20240401": ("27.5297", "39.1", "28.9"),
    "20241001": ("28.1664", "38.5", "28.5"),
    "STANDARD": ("28.0239", "36.2", "25.8"),
}

# DRG reimbursement standard rates per class: (mnemonic, [(effective date, standard rate)],
# [(effective date, facility, active, facility rate)]). Medicare PPS has one rate set (10/01/22).
REIMBURSEMENT_RATES: list[tuple[str, list[tuple[str, str]], list[tuple[str, str, str, str]]]] = [
    ("01", [("20221001", "6375.74")], [("20221001", "MCLU", "Y", "6618.20"), ("20221001", "MCHL", "Y", "6492.11")]),
    ("02", [("20221001", "6375.74"), ("20231001", "6497.77"), ("20241001", "6682.35")], []),
    ("03", [("20221001", "5402.18"), ("20231001", "5516.40"), ("20241001", "5644.92")], []),
    ("04", [("20221001", "7912.50"), ("20231001", "8104.25"), ("20241001", "8321.00")], []),
    ("05", [("20221001", "8640.00"), ("20231001", "8915.00"), ("20241001", "9210.00")], []),
    ("06", [("20221001", "6120.33"), ("20231001", "6258.71"), ("20241001", "6409.18")], []),
    ("07", [("20221001", "7425.00"), ("20231001", "7610.00"), ("20241001", "7805.00")], []),
    ("08", [("20221001", "8115.00"), ("20231001", "8340.00"), ("20241001", "8575.00")], []),
    ("09", [("20221001", "5588.40"), ("20231001", "5702.16"), ("20241001", "5830.75")], []),
    ("10", [("20221001", "6290.85"), ("20231001", "6433.10"), ("20241001", "6588.62")], []),
    ("11", [("20221001", "4975.00"), ("20231001", "5080.00"), ("20241001", "5195.00")], []),
    ("12", [("20221001", "6512.47"), ("20231001", "6655.03"), ("20241001", "6829.90")], []),
    ("13", [("20221001", "7350.00"), ("20231001", "7562.50"), ("20241001", "7790.00")], []),
    ("14", [("20221001", "6000.00"), ("20231001", "6150.00"), ("20241001", "6300.00")], []),
    ("15", [("20221001", "0.00"), ("20231001", "0.00"), ("20241001", "0.00")], []),
    ("16", [("20221001", "5850.00"), ("20231001", "5990.00"), ("20241001", "6140.00")], []),
    ("98", [("20221001", "7680.00"), ("20231001", "7865.00"), ("20241001", "8050.00")], []),
    ("99", [("20221001", "9450.00"), ("20231001", "9725.00"), ("20241001", "9990.00")], []),
]

# Groupers (mnemonic, name, payer), as the Grouper Name Lookup lists them (Mnemonic order).
GROUPERS = [
    ("ALABAMA BCBS EAPG", "Alabama BCBS EAPG", "181"),
    ("ALABAMA MEDICAID APR", "Alabama Medicaid APR", "183"),
    ("ALASKA APR-DRG APR", "Alaska APR-DRG APR", "200"),
    ("AP NY", "All Patient DRG NY", "2"),
    ("APC", "APC", "23"),
    ("APR", "All Patient Refined", "12"),
    ("APR ALL VERSION", "APR All Version", "36"),
    ("ARIZONA MCD APR", "Arizona MCD APR", "168"),
    ("ASC PYMT GRPS", "ASC Payment Groups", "14"),
    ("CA MEDICAID APR", "California Medicaid APR", "156"),
    ("CO MEDICAID APR", "Colorado Medicaid APR DRG", "162"),
    ("COLORADO MEDICAID EAPG", "Colorado Medicaid EAPG", "180"),
    ("CT CMAP", "Connecticut Medicaid Assist. Prg APC", "184"),
    ("CT MCD APR", "CT Medicaid APR", "174"),
    ("DC BCBS", "DC Blue Cross/Blue Shield", "110"),
    ("DC CAP", "DC Capital Care", "111"),
    ("DC MCD", "DC Medicaid", "105"),
    ("DC MCD APR", "DC Mcd APR", "169"),
    ("DC MCD EAPG", "DC Mcd EAPG", "170"),
    ("ENH APGS", "Enhanced APGS", "41"),
    ("FL MEDICAID APR", "Florida Medicaid APR", "158"),
    ("FL MEDICAID EAPG", "Florida Medicaid EAPG", "186"),
    ("MEDICARE", "Medicare MS-DRG", "1"),
    ("TRICARE", "Tricare DRG", "8"),
]

# Download files of each grouper version's DictDownloadFileVersion record.
DOWNLOAD_FILES = [
    "MisAbsCodeEdit", "MisAbsProc", "MisAbsProcClusters", "MisAbsProcGems", "MisAbsProcOrAttr",
    "MisComComExcTable", "MisDrgCmg", "MisDrgCostWt", "MisDx", "MisDxAttribute", "MisDxGems",
    "MisGrouperDispos", "MisGrouperVersion", "MisMdcMcc",
]


def download_files(version: str) -> list[str]:
    tag = version.replace(".", "_")
    return [f"DownloadInstructions{tag}.pdf"] + [f"Ver{version}{name}.txt" for name in DOWNLOAD_FILES]


def grouper_version_sort_key(version: str) -> str:
    """Mnemonic order of the product: newest year first, each base version before its .1."""
    major, _, minor = version.partition(".")
    return f"{999 - int(major):03d}.{minor or '0'}"
