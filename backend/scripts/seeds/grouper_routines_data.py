"""Seed data of the grouper routines: WEB grouper versions, extra MS-DRGs the test grouper assigns,
CC designations of the seeded ICD-10-CM codes, and GEMs pairs.

MS-DRG titles, ICD-9-CM / ICD-10 codes, titles and GEMs pairs are the public CMS code sets;
relative weights and lengths of stay are realistic values in the shape of the existing DRG data.
"""

from __future__ import annotations

# WEB Grouper Versions, newest first (as the "Grouper Versions Found on WEB" list shows them).
WEB_VERSIONS = [
    "43.1", "43", "42.1", "42", "41.1", "41", "40.1", "40", "39.1", "39", "38", "37", "36", "35", "34", "33",
    "32icd10", "32", "31icd10", "31", "30", "29", "28", "27", "26",
]

# MS-DRGs added for the test patient grouper: (code, title, weight, ALOS, GLOS) at the 10/01/24 base
# (the STANDARD row applies the 04/01/26 factors, e.g. DRG 983 → 1.6681 / 2.7 / 2.0).
GROUPER_DRGS = [
    ("391", "ESOPHAGITIS, GASTROENTERITIS AND MISCELLANEOUS DIGESTIVE DISORDERS WITH MCC", 1.1874, 5.1, 3.9),
    ("867", "OTHER INFECTIOUS AND PARASITIC DISEASES DIAGNOSES WITH MCC", 2.0391, 7.3, 5.5),
    ("868", "OTHER INFECTIOUS AND PARASITIC DISEASES DIAGNOSES WITH CC", 1.0627, 4.7, 3.7),
    ("869", "OTHER INFECTIOUS AND PARASITIC DISEASES DIAGNOSES WITHOUT CC/MCC", 0.7853, 3.6, 2.9),
    ("981", "EXTENSIVE O.R. PROCEDURES UNRELATED TO PRINCIPAL DIAGNOSIS WITH MCC", 4.4306, 13.1, 10.4),
    ("982", "EXTENSIVE O.R. PROCEDURES UNRELATED TO PRINCIPAL DIAGNOSIS WITH CC", 2.5612, 6.8, 5.3),
    ("983", "EXTENSIVE O.R. PROCEDURES UNRELATED TO PRINCIPAL DIAGNOSIS WITHOUT CC/MCC", 1.67665, 2.8723, 2.1277),
]

# Exclusion group (PDX collection) of each ICD-10-CM category as principal diagnosis.
PDX_GROUPS = {"A00": 2, "A01": 4, "A02": 5, "A03": 6, "A04": 7, "A05": 8, "A06": 9, "A07": 10, "A08": 11, "A09": 12}
# Categories that group to MDC 18 (infectious & parasitic, systemic) as principal diagnosis;
# every other seeded category groups to MDC 6 (digestive).
MDC18_PREFIXES = ("A01", "A02.1", "A02.2")
# Secondary-diagnosis severity: MCC codes; codes that are not a CC; every other code is a CC.
MCC_CODES = {"A01.01", "A01.03", "A02.1", "A02.21", "A02.22", "A05.1", "A06.4", "A06.5", "A06.6"}
NON_CC_PREFIXES = ("A08", "A09", "A05.9", "A07.8", "A07.9")

# GEMs: (file type, source, target, ICD-9-CM title, approximate). ICD-10 titles come from the
# ICD dictionaries of the To / From version.
GEMS = [
    ("dx_9_10", "001.0", "A00.0", "Cholera due to vibrio cholerae", False),
    ("dx_9_10", "001.1", "A00.1", "Cholera due to vibrio cholerae el tor", False),
    ("dx_9_10", "001.9", "A00.9", "Cholera, unspecified", False),
    ("dx_9_10", "002.0", "A01.00", "Typhoid fever", True),
    ("dx_9_10", "002.1", "A01.1", "Paratyphoid fever A", False),
    ("dx_9_10", "002.2", "A01.2", "Paratyphoid fever B", False),
    ("dx_9_10", "002.3", "A01.3", "Paratyphoid fever C", False),
    ("dx_9_10", "002.9", "A01.4", "Paratyphoid fever, unspecified", False),
    ("dx_9_10", "003.0", "A02.0", "Salmonella gastroenteritis", False),
    ("dx_9_10", "003.1", "A02.1", "Salmonella septicemia", False),
    ("dx_9_10", "003.20", "A02.20", "Localized salmonella infection, unspecified", False),
    ("dx_9_10", "003.21", "A02.21", "Salmonella meningitis", False),
    ("dx_9_10", "003.22", "A02.22", "Salmonella pneumonia", False),
    ("dx_9_10", "003.23", "A02.23", "Salmonella arthritis", False),
    ("dx_9_10", "003.24", "A02.24", "Salmonella osteomyelitis", False),
    ("dx_9_10", "003.29", "A02.25", "Other localized salmonella infections", True),
    ("dx_9_10", "003.29", "A02.29", "Other localized salmonella infections", True),
    ("dx_9_10", "003.8", "A02.8", "Other specified salmonella infections", False),
    ("dx_9_10", "003.9", "A02.9", "Salmonella infection, unspecified", False),
    ("dx_9_10", "004.0", "A03.0", "Shigella dysenteriae", False),
    ("dx_9_10", "004.1", "A03.1", "Shigella flexneri", False),
    ("dx_9_10", "004.2", "A03.2", "Shigella boydii", False),
    ("dx_9_10", "004.3", "A03.3", "Shigella sonnei", False),
    ("dx_9_10", "004.8", "A03.8", "Other specified shigella infections", False),
    ("dx_9_10", "004.9", "A03.9", "Shigellosis, unspecified", False),
    ("dx_9_10", "005.0", "A05.0", "Staphylococcal food poisoning", False),
    ("dx_9_10", "005.1", "A05.1", "Botulism food poisoning", False),
    ("dx_9_10", "005.2", "A05.2", "Food poisoning due to Clostridium perfringens (C. welchii)", False),
    ("dx_9_10", "005.4", "A05.3", "Food poisoning due to Vibrio parahaemolyticus", False),
    ("dx_9_10", "005.81", "A05.5", "Food poisoning due to Vibrio vulnificus", False),
    ("dx_9_10", "005.9", "A05.9", "Food poisoning, unspecified", False),
    ("dx_9_10", "006.0", "A06.0", "Acute amebic dysentery without mention of abscess", False),
    ("dx_9_10", "006.1", "A06.1", "Chronic intestinal amebiasis without mention of abscess", False),
    ("dx_9_10", "006.2", "A06.2", "Amebic nondysenteric colitis", False),
    ("dx_9_10", "006.3", "A06.4", "Amebic liver abscess", False),
    ("dx_9_10", "006.4", "A06.5", "Amebic lung abscess", False),
    ("dx_9_10", "006.5", "A06.6", "Amebic brain abscess", False),
    ("dx_9_10", "006.6", "A06.7", "Amebic skin ulceration", False),
    ("dx_9_10", "006.9", "A06.9", "Amebiasis, unspecified", False),
    ("dx_9_10", "007.0", "A07.0", "Balantidiasis", False),
    ("dx_9_10", "007.1", "A07.1", "Giardiasis", False),
    ("dx_9_10", "007.4", "A07.2", "Cryptosporidiosis", False),
    ("dx_9_10", "007.5", "A07.4", "Cyclosporiasis", False),
    ("dx_9_10", "008.61", "A08.0", "Enteritis due to rotavirus", False),
    ("dx_9_10", "008.62", "A08.2", "Enteritis due to adenovirus", False),
    ("dx_9_10", "008.63", "A08.11", "Enteritis due to norwalk virus", False),
    ("dx_10_9", "A00.0", "001.0", "Cholera due to vibrio cholerae", False),
    ("dx_10_9", "A00.1", "001.1", "Cholera due to vibrio cholerae el tor", False),
    ("dx_10_9", "A00.9", "001.9", "Cholera, unspecified", False),
    ("dx_10_9", "A01.00", "002.0", "Typhoid fever", False),
    ("dx_10_9", "A01.01", "002.0", "Typhoid fever", True),
    ("dx_10_9", "A01.02", "002.0", "Typhoid fever", True),
    ("dx_10_9", "A01.03", "002.0", "Typhoid fever", True),
    ("dx_10_9", "A01.04", "002.0", "Typhoid fever", True),
    ("dx_10_9", "A01.05", "002.0", "Typhoid fever", True),
    ("dx_10_9", "A01.09", "002.0", "Typhoid fever", True),
    ("dx_10_9", "A01.1", "002.1", "Paratyphoid fever A", False),
    ("dx_10_9", "A01.2", "002.2", "Paratyphoid fever B", False),
    ("dx_10_9", "A01.3", "002.3", "Paratyphoid fever C", False),
    ("dx_10_9", "A01.4", "002.9", "Paratyphoid fever, unspecified", False),
    ("dx_10_9", "A02.0", "003.0", "Salmonella gastroenteritis", False),
    ("dx_10_9", "A02.1", "003.1", "Salmonella septicemia", False),
    ("dx_10_9", "A02.20", "003.20", "Localized salmonella infection, unspecified", False),
    ("dx_10_9", "A02.21", "003.21", "Salmonella meningitis", False),
    ("dx_10_9", "A02.22", "003.22", "Salmonella pneumonia", False),
    ("dx_10_9", "A02.23", "003.23", "Salmonella arthritis", False),
    ("dx_10_9", "A02.24", "003.24", "Salmonella osteomyelitis", False),
    ("dx_10_9", "A02.25", "003.29", "Other localized salmonella infections", True),
    ("dx_10_9", "A02.29", "003.29", "Other localized salmonella infections", False),
    ("dx_10_9", "A02.8", "003.8", "Other specified salmonella infections", False),
    ("dx_10_9", "A02.9", "003.9", "Salmonella infection, unspecified", False),
    ("dx_10_9", "A03.0", "004.0", "Shigella dysenteriae", False),
    ("dx_10_9", "A03.1", "004.1", "Shigella flexneri", False),
    ("dx_10_9", "A03.2", "004.2", "Shigella boydii", False),
    ("dx_10_9", "A03.3", "004.3", "Shigella sonnei", False),
    ("dx_10_9", "A03.8", "004.8", "Other specified shigella infections", False),
    ("dx_10_9", "A03.9", "004.9", "Shigellosis, unspecified", False),
    ("dx_10_9", "A04.0", "008.01", "Intestinal infection due to enteropathogenic E. coli", False),
    ("dx_10_9", "A04.1", "008.02", "Intestinal infection due to enterotoxigenic E. coli", False),
    ("dx_10_9", "A04.2", "008.03", "Intestinal infection due to enteroinvasive E. coli", False),
    ("dx_10_9", "A04.3", "008.04", "Intestinal infection due to enterohemorrhagic E. coli", False),
    ("dx_10_9", "A04.5", "008.43", "Intestinal infection due to campylobacter", False),
    ("dx_10_9", "A04.6", "008.44", "Intestinal infection due to yersinia enterocolitica", False),
    ("dx_10_9", "A09", "009.0", "Infectious colitis, enteritis, and gastroenteritis", True),
]

# ICD-10-PCS ventricular bypass → ICD-9-CM ventricular shunt (by bypass destination, the 6th character).
PCS_SHUNTS = {
    "0": ("02.31", "Ventricular shunt to structure in head and neck"),
    "1": ("02.31", "Ventricular shunt to structure in head and neck"),
    "2": ("02.32", "Ventricular shunt to circulatory system"),
    "3": ("02.32", "Ventricular shunt to circulatory system"),
    "4": ("02.33", "Ventricular shunt to thoracic cavity"),
    "5": ("02.34", "Ventricular shunt to abdominal cavity and organs"),
    "6": ("02.34", "Ventricular shunt to abdominal cavity and organs"),
    "7": ("02.35", "Ventricular shunt to urinary system"),
    "8": ("02.39", "Other operations to establish drainage of ventricle"),
}
