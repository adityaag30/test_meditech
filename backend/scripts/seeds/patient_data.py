"""Fictional patients and accounts of Marlowe Coast Health (seed data).

`RECORDED_ACCOUNTS` are the accounts the coder desktop screens show, with the recording's id shapes
and dates (names, clients and insurers replaced by fictional ones). The bulk volume is generated
deterministically from the name pools below.
"""

from __future__ import annotations

# Additional staff for the Person Lookup (mnemonic, name, initials, is_provider, device).
EXTRA_STAFF: list[tuple[str, str, str, bool, str]] = [
    ("RQA8242", "Bramley,Gina", "GB", False, "MCWQUAP31EFL2"),
    ("OPT2985", "Abara,Tomasz", "TA", False, "MCWQUAP12EFL2"),
    ("MYE4686", "Abbas,Leilani", "LA", False, "MCWQUAP14EFL2"),
    ("NSI4597", "Abbington,Marcelle", "MA", True, "MCWQUAP19EFL2"),
    ("CBI5623", "Abels,Corinne", "CA", False, "MCWQUAP21EFL2"),
    ("OKM3860", "Aberle,Priya", "PA", False, "MCWQUAP23EFL2"),
    ("NAL2993", "Ablett,Soren", "SA", True, "MCWQUAP25EFL2"),
    ("BEA1946", "Abney,Callum", "CA", False, "MCWQUAP27EFL2"),
    ("MDO3349", "Abrams,Yusuf", "YA", False, "MCWQUAP29EFL2"),
    ("OAV4946", "Acheson,Elio", "EA", True, "MCWQUAP33EFL2"),
    ("BEA5165", "Acheson,Gwendolyn", "GA", False, "MCWQUAP35EFL2"),
    ("CSU3902", "Achterberg,Kasim", "KA", False, "MCWQUAP37EFL2"),
    ("KTE3659", "Ackland,Marisela", "MA", True, "MCWQUAP39EFL2"),
    ("HOL1991", "Ackroyd,Rosalind", "RA", False, "MCWQUAP43EFL2"),
    ("HEJ5829", "Acosta,Yolanda", "YA", False, "MCWQUAP45EFL2"),
    ("DZE9929", "Acre,Zebulon", "ZA", False, "MCWQUAP47EFL2"),
    ("LDO2731", "Adair Fenwick,Anselm", "AA", True, "MCWQUAP49EFL2"),
    ("QTI3682", "Adair Moreno,Yara", "YA", False, "MCWQUAP51EFL2"),
    ("OGI3517", "Adamczyk,Kieran", "KA", False, "MCWQUAP53EFL2"),
    ("TWE7714", "Bexley,Orla", "OB", False, "MCWQUAP55EFL2"),
    ("FHA2650", "Castellane,Ivo", "IC", True, "MCWQUAP57EFL2"),
    ("PLU6083", "Dunmore,Hester", "HD", False, "MCWQUAP59EFL2"),
    ("SKO4471", "Fairweather,Nils", "NF", False, "MCWQUAP61EFL2"),
    ("GMA9150", "Halloran,Bettina", "BH", True, "MCWQUAP63EFL2"),
]

# (account, facility, reg type, patient class, status, location, location name, admit local,
#  discharge local, abs status, financial class, insurance, client, disposition,
#  patient: (last, first, birthdate MM/DD/YYYY, sex, mrn, emr))
_AZ_CLIENT = ("SELF PAY", "SYSTEM ASSIGNED CODE", "BAYVIEW EMPLOYEE HEALTH", "Home or Self")
RECORDED_ACCOUNTS: list[tuple[str, ...]] = [
    ("V00000001619", "MCBV", "REF", "CLIENT", "DEP", "V.LAB", "LABORATORY", "07/07/26 13:12", "07/07/26 13:13",
     "None", *_AZ_CLIENT, "Arden", "Zion", "07/08/2000", "F", "B000000811", "M00000813"),
    ("V00000001627", "MCBV", "REF", "CLIENT", "DEP", "V.LAB", "LABORATORY", "07/07/26 13:20", "07/07/26 13:21",
     "None", *_AZ_CLIENT, "Arden", "Zion", "07/08/2000", "F", "B000000812", "M00000814"),
    ("V00000001635", "MCBV", "REF", "CLIENT", "DEP", "V.LAB", "LABORATORY", "07/07/26 13:28", "07/07/26 13:29",
     "None", *_AZ_CLIENT, "Arden", "Zion", "07/08/2000", "F", "B000000813", "M00000815"),
    ("V00000001643", "MCBV", "REF", "CLIENT", "DEP", "V.LAB", "LABORATORY", "07/07/26 13:37", "07/07/26 13:38",
     "None", *_AZ_CLIENT, "Arden", "Zion", "07/08/1990", "M", "B000000814", "M00000816"),
    ("V00000001651", "MCBV", "REF", "CLIENT", "DEP", "V.LAB", "LABORATORY", "07/07/26 13:46", "07/07/26 13:47",
     "None", *_AZ_CLIENT, "Arden", "Zion", "07/08/1990", "M", "B000000815", "M00000817"),
    ("V00000001660", "MCBV", "REF", "CLIENT", "DEP", "V.LAB", "LABORATORY", "07/07/26 13:55", "07/07/26 13:56",
     "None", *_AZ_CLIENT, "Arden", "Zion", "07/08/2000", "F", "B000000816", "M00000818"),
    ("V00000001686", "MCBV", "REF", "CLIENT", "DEP", "V.LAB", "LABORATORY", "07/07/26 14:10", "07/07/26 14:11",
     "None", *_AZ_CLIENT, "Arden", "Zion", "07/08/2000", "F", "B000000819", "M00000821"),
    ("V00000001694", "MCBV", "REF", "CLIENT", "DEP", "V.LAB", "LABORATORY", "07/07/26 14:18", "07/07/26 14:19",
     "None", *_AZ_CLIENT, "Arden", "Zion", "07/08/2000", "F", "B000000820", "M00000822"),
    ("F00000003204", "MCLU", "ER", "ER", "DEP", "F.ED", "EMERGENCY DEPT", "07/22/26 09:14", "07/22/26 15:40",
     "None", "COMMERCIAL", "SEAGROVE MUTUAL HMO", "", "Home or Self",
     "Abbington", "Clara", "11/09/1971", "F", "B000002031", "M00002033"),
    ("F00000003328", "MCLU", "ER", "ER", "DEP", "F.ED", "EMERGENCY DEPT", "07/23/26 11:02", "07/23/26 16:25",
     "None", "MEDICARE PPS", "MEDICARE PART A", "", "Home or Self",
     "Abernathy", "Celeste", "11/09/1971", "F", "B000002083", "M00002085"),
    ("F00000003557", "MCLU", "IN", "IN", "DIS", "F.4W", "4 WEST MED SURG", "07/30/26 07:48", "08/01/26 10:15",
     "None", "MEDICARE PPS", "MEDICARE PART A", "", "Home Health Service",
     "Ackerly", "Ines", "11/09/1971", "F", "B000002474", "M00002476"),
    ("F00000003654", "MCLU", "ER", "ER", "DEP", "F.ED", "EMERGENCY DEPT", "07/28/26 08:31", "07/28/26 12:05",
     "None", "COMMERCIAL", "SEAGROVE MUTUAL HMO", "", "Home or Self",
     "Acevedo", "Lorna", "11/09/1971", "F", "B000002864", "M00002866"),
    ("F00000003662", "MCLU", "ER", "ER", "DEP", "F.ED", "EMERGENCY DEPT", "07/28/26 10:47", "07/28/26 14:22",
     "None", "PPO", "TIDEWATER HEALTH PPO", "", "Home or Self",
     "Adair", "Philippa", "11/09/1971", "F", "B000002884", "M00002886"),
    ("F00000003689", "MCLU", "ER", "ER", "DEP", "F.ED", "EMERGENCY DEPT", "07/28/26 16:09", "07/28/26 21:30",
     "None", "MEDICAID", "SUNSHORE MEDICAID", "", "Home or Self",
     "Addison", "Rhea", "11/09/1971", "F", "B000002904", "M00002906"),
    ("F00000004561", "MCLU", "ER", "ER", "DEP", "F.ED", "EMERGENCY DEPT", "07/30/26 13:55", "07/30/26 18:40",
     "None", "SELF PAY", "SYSTEM ASSIGNED CODE", "", "Left Against Medical Advice",
     "Abram", "Odette", "11/09/1971", "F", "B000003681", "M00003683"),
    ("D00000000043", "MCHL", "ER", "ER", "DEP", "D.ED", "EMERGENCY DEPT", "04/09/26 09:44", "04/14/26 11:37",
     "None", "PPO", "TIDEWATER HEALTH PPO", "", "Home or Self",
     "Tavener", "Merritt", "07/07/1987", "M", "B000000016", "M00000017"),
]

LAST_NAMES = [
    "Ashcombe", "Bellweather", "Calloway", "Daventry", "Ellsworth", "Fairbanks", "Garroway", "Hollister",
    "Ingleby", "Jessop", "Kittredge", "Langford", "Merriman", "Northcott", "Ormsby", "Pendleton",
    "Quarrington", "Rushmore", "Stanhope", "Thackery", "Underhill", "Vasquez-Lowe", "Whitcombe", "Yardley",
    "Alcantara", "Beaumont", "Cardenas", "Delgado", "Esposito", "Fonseca", "Galloway", "Haverford",
    "Ibarra", "Jaramillo", "Kowalczyk", "Lindqvist", "Marchetti", "Nakashima", "Okonkwo", "Pacheco",
    "Quintero", "Rosales", "Szymanski", "Takahara", "Uribe", "Valderrama", "Wexley", "Zamora",
    "Abernethy", "Achebe", "Adeyemi", "Albright", "Ambrose", "Ansel", "Archer", "Ashdown",
]
FIRST_NAMES_F = [
    "Adelaide", "Beatrix", "Calista", "Delphine", "Elowen", "Fiona", "Genevieve", "Harriet", "Isadora",
    "Juliet", "Katarina", "Lucinda", "Marisol", "Nadia", "Ophelia", "Perpetua", "Rosalie", "Sabine",
    "Tamsin", "Valentina", "Winifred", "Ximena", "Yvette", "Zinnia", "Amara", "Bianca", "Constance",
]
FIRST_NAMES_M = [
    "Alaric", "Barnaby", "Cassius", "Desmond", "Emrys", "Florian", "Gideon", "Horatio", "Ignatius",
    "Jasper", "Kenji", "Leander", "Mattias", "Nikolai", "Octavio", "Peregrine", "Quentin", "Rafferty",
    "Silas", "Thaddeus", "Ulrich", "Vaughn", "Wendell", "Xavier", "Yannick", "Zeke", "Anselm",
]
MIDDLE_INITIALS = ["", "", "", "A", "B", "C", "D", "E", "J", "L", "M", "R", "S", "T"]
STREETS = [
    "Gull Point Rd", "Saltmarsh Ln", "Harbor View Dr", "Cypress Bend Way", "Pelican Ct", "Driftwood Ave",
    "Bayshore Blvd", "Mangrove Cir", "Sandpiper St", "Tidewater Pkwy", "Seagrape Ter", "Coral Reef Dr",
]
CITIES = [
    ("Marlowe Bay", "33180", "Seaview"), ("Cypress Hollow", "33176", "Seaview"),
    ("Harborline", "33136", "Port Ellis"), ("Northgate", "33016", "Port Ellis"),
    ("Westbrook", "33025", "Seaview"), ("Oakmere", "33021", "Calder"), ("Lakeshore", "33146", "Calder"),
]
INSURERS = {
    "MEDICARE PPS": "MEDICARE PART A",
    "MEDICAID": "SUNSHORE MEDICAID",
    "COMMERCIAL": "SEAGROVE MUTUAL HMO",
    "PPO": "TIDEWATER HEALTH PPO",
    "MANAGED CARE MEDICARE": "BAYLINE MEDICARE ADVANTAGE",
    "WORKERS COMPENSATION": "COASTAL WORKERS COMP TRUST",
    "SELF PAY": "SYSTEM ASSIGNED CODE",
    "CHARITY": "MCH FINANCIAL ASSISTANCE",
}
# Reg type -> (patient class, location suffix, location name, typical stay days range)
REG_PROFILES: dict[str, tuple[str, str, str, int, int]] = {
    "IN": ("IN", "4W", "4 WEST MED SURG", 2, 9),
    "ER": ("ER", "ED", "EMERGENCY DEPT", 0, 0),
    "REF": ("OUT", "LAB", "LABORATORY", 0, 0),
    "SDC": ("SDC", "SDS", "SAME DAY SURGERY", 0, 0),
    "RCR": ("RCR", "INF", "INFUSION CENTER", 0, 0),
    "CLI": ("AMB", "CLN", "FAMILY MEDICINE CLINIC", 0, 0),
}
DISPOSITIONS = [
    "Home or Self", "Home or Self", "Home or Self", "Home Health Service", "Skilled Nursing Facility",
    "Transferred to Acute Care", "Left Against Medical Advice",
]
