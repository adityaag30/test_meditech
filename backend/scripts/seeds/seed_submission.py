"""Seed the Submission Management / Compile Selected Accounts / Abstracting Statistical Desktop data
(idempotent): the Registration Service lookup, selection file 1, the user's Patient List Criteria and
statistics criteria, and the registered accounts the statistical grid counts.

The statistical accounts reproduce the recorded grid exactly (unfinalized accounts registered
06/26/26 – 07/31/26 per facility: the visible 07/26 – 07/31 columns and every Range Total), plus the
recorded Patient Class split of Bayview on 07/28/26."""

from __future__ import annotations

import random
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from typing import Any
from zoneinfo import ZoneInfo

from app.config import settings
from app.models import (
    Account,
    Dictionary,
    DictionaryEntry,
    Facility,
    Patient,
    SelectionFile,
    SelectionFileFacility,
    SelectionFileField,
    StaffUser,
    StatisticsCriteria,
)
from app.services.dictionary_service import index_words
from app.services.keyset import mnemonic_sort_key, normalize
from sqlalchemy import func, insert, select
from sqlalchemy.orm import Session

from scripts.seeds.patient_data import (
    CITIES,
    FIRST_NAMES_F,
    FIRST_NAMES_M,
    INSURERS,
    LAST_NAMES,
    MIDDLE_INITIALS,
    STREETS,
)

LOCAL = ZoneInfo("America/New_York")
FIRST_DAY = date(2026, 6, 26)
DAYS = 36  # 06/26/26 – 07/31/26
MRN_BASE = 2_000_000
ACCT_BASE = 2_000_000

# Facility -> (counts 07/26 … 07/31, Range Total), from the recorded grid.
RECORDED_GRID: dict[str, tuple[tuple[int, ...], int]] = {
    "MCBV": ((388, 391, 523, 604, 675, 697), 10_175),
    "MCCH": ((337, 351, 475, 490, 496, 521), 8_532),
    "MCHL": ((305, 309, 498, 545, 553, 569), 8_187),
    "MCNG": ((245, 252, 268, 294, 327, 388), 6_108),
    "MCLU": ((291, 293, 305, 313, 321, 373), 6_940),
    "MCWB": ((228, 229, 238, 292, 307, 338), 5_593),
    "MCOM": ((217, 218, 221, 227, 432, 497), 5_694),
}
# Bayview, 07/28/26, by patient class (the recorded drill-down: total 523).
BAYVIEW_0728 = {"CLIENT": 96, "ER": 166, "IN": 106, "INO": 23, "OUT": 86, "RCR": 19, "SDC": 27}
# Patient class -> (reg type, location suffix, location name, min stay days, max stay days)
CLASS_PROFILES: dict[str, tuple[str, str, str, int, int]] = {
    "CLIENT": ("REF", "LAB", "LABORATORY", 0, 0),
    "ER": ("ER", "ED", "EMERGENCY DEPT", 0, 0),
    "IN": ("IN", "4W", "4 WEST MED SURG", 2, 9),
    "INO": ("INO", "4W", "4 WEST MED SURG", 1, 2),
    "OUT": ("REF", "LAB", "LABORATORY", 0, 0),
    "RCR": ("RCR", "INF", "INFUSION CENTER", 0, 0),
    "SDC": ("SDC", "SDS", "SAME DAY SURGERY", 0, 0),
}
REGISTRATION_SERVICES = [
    ("ADOL", "ADOLESCENT MEDICINE"), ("BEH", "BEHAVIORAL HEALTH"), ("BEHIP", "BEHAVIORAL HEALTH"),
    ("CARD", "CARDIOLOGY"), ("EMER", "EMERGENCY MEDICINE"), ("GI", "GASTROENTEROLOGY"),
    ("GSUR", "GENERAL SURGERY"), ("IM", "INTERNAL MEDICINE"), ("NEPH", "NEPHROLOGY"), ("NEUR", "NEUROLOGY"),
    ("OB", "OBSTETRICS"), ("ONC", "ONCOLOGY"), ("ORTH", "ORTHOPEDICS"), ("PED", "PEDIATRICS"),
    ("PULM", "PULMONOLOGY"), ("REHAB", "REHABILITATION"), ("URO", "UROLOGY"),
]


def _utc(local: datetime) -> datetime:
    return local.replace(tzinfo=LOCAL).astimezone(timezone.utc).replace(tzinfo=None)


def _split(total: int, weights: list[float]) -> list[int]:
    """Largest-remainder split of `total` in proportion to `weights`."""
    raw = [total * w / sum(weights) for w in weights]
    out = [int(r) for r in raw]
    for i in sorted(range(len(raw)), key=lambda i: raw[i] - out[i], reverse=True)[: total - sum(out)]:
        out[i] += 1
    return out


def _daily_counts() -> dict[str, list[int]]:
    """Per facility, the 36 daily counts: earlier days ramp up toward the recorded week."""
    ramp = [0.35 + 1.65 * (i / 29) ** 1.4 for i in range(30)]
    return {fac: _split(total - sum(week), ramp) + list(week) for fac, (week, total) in RECORDED_GRID.items()}


def _registration_services(db: Session) -> None:
    d = db.scalars(select(Dictionary).where(Dictionary.slug == "registration-service")).first()
    if d is None:
        d = Dictionary(
            slug="registration-service", title="Registration Service Dictionary", key_label="Registration Service",
            lookup_title="Registration Service Lookup", versioned=False, editable=False, has_facilities=False,
        )
        db.add(d)
        db.flush()
    have = set(db.scalars(select(DictionaryEntry.mnemonic).where(DictionaryEntry.dictionary_id == d.id)))
    stamp = datetime(2025, 11, 20, 15, 10)
    for mnemonic, name in REGISTRATION_SERVICES:
        if mnemonic in have:
            continue
        e = DictionaryEntry(
            dictionary_id=d.id, version="", mnemonic=mnemonic, search_mnemonic=normalize(mnemonic),
            sort_mnemonic=mnemonic_sort_key(mnemonic, False), active=True, name=name, search_name=normalize(name),
            source="Standard", attributes={}, last_edited_at=stamp, created_at=stamp, updated_at=stamp,
        )
        db.add(e)
        db.flush()
        index_words(db, e)


def _statistical_accounts(db: Session) -> int:
    facilities = {f.mnemonic: f for f in db.scalars(select(Facility).where(Facility.mnemonic.in_(list(RECORDED_GRID))))}
    if db.scalar(select(func.count()).select_from(Patient).where(Patient.mrn == f"B{MRN_BASE:09d}")):
        return 0
    rng = random.Random(20260728)
    fin_classes = list(INSURERS)
    class_weights = list(BAYVIEW_0728.values())
    classes = list(BAYVIEW_0728)
    patients: list[dict[str, Any]] = []
    accounts: list[dict[str, Any]] = []
    for fac_mn, counts in _daily_counts().items():
        fac = facilities[fac_mn]
        prefix = fac.acct_prefix
        seq = ACCT_BASE
        recent: list[int] = []
        for day_i, n in enumerate(counts):
            day = FIRST_DAY + timedelta(days=day_i)
            if fac_mn == "MCBV" and day == date(2026, 7, 28):
                day_classes = [c for c, k in BAYVIEW_0728.items() for _ in range(k)]
            else:
                day_classes = rng.choices(classes, class_weights, k=n)
            for pclass in day_classes:
                if recent and rng.random() < 0.28:
                    pidx = rng.choice(recent)
                else:
                    pidx = len(patients)
                    patients.append(_patient(rng, pidx))
                    recent = (recent + [pidx])[-400:]
                reg, loc_suffix, loc_name, min_d, max_d = CLASS_PROFILES[pclass]
                # Local registration times 06:00–19:59 keep the UTC date equal to the local date in summer.
                admit = datetime(day.year, day.month, day.day, rng.randint(6, 19), rng.randint(0, 59))
                stay = timedelta(days=rng.randint(min_d, max_d), hours=rng.randint(1, 6), minutes=rng.randint(0, 59))
                disch = admit + stay
                fin = rng.choice(fin_classes)
                seq += 1
                admit_at, disch_at = _utc(admit), _utc(disch)
                accounts.append({
                    "account_number": f"{prefix}{seq:0{12 - len(prefix)}d}", "patient_idx": pidx,
                    "facility_id": fac.id, "reg_type": reg, "patient_class": pclass,
                    "status": "DIS" if reg in ("IN", "INO") else "DEP",
                    "location": f"{prefix}.{loc_suffix}", "location_name": loc_name,
                    "room_bed": f"{rng.randint(2, 6)}{rng.randint(10, 40)}-{rng.choice('AB')}" if reg in ("IN", "INO") else "",
                    "initial_location": loc_name if reg in ("IN", "INO") else "",
                    "admit_at": admit_at, "discharge_at": disch_at,
                    "discharge_disposition": rng.choice(["Home or Self", "Home or Self", "Home Health Service"]),
                    "abs_status": rng.choices(["None", "In Process", "Ready"], [70, 20, 10])[0],
                    "financial_class": fin, "primary_insurance": INSURERS[fin], "client": "",
                    "total_amount": Decimal(rng.randint(9500, 3_900_000)) / 100,
                    "created_at": admit_at, "updated_at": disch_at,
                })
    for chunk in range(0, len(patients), 5000):
        db.execute(insert(Patient), patients[chunk : chunk + 5000])
    ids = dict(
        db.execute(select(Patient.mrn, Patient.id).where(Patient.mrn >= f"B{MRN_BASE:09d}")).tuples().all()
    )
    rows = []
    for a in accounts:
        row = dict(a)
        row["patient_id"] = ids[f"B{MRN_BASE + int(row.pop('patient_idx')):09d}"]
        rows.append(row)
    for chunk in range(0, len(rows), 5000):
        db.execute(insert(Account), rows[chunk : chunk + 5000])
    return len(rows)


def _patient(rng: random.Random, n: int) -> dict[str, Any]:
    sex = rng.choice("MF")
    first = rng.choice(FIRST_NAMES_M if sex == "M" else FIRST_NAMES_F)
    last = rng.choice(LAST_NAMES)
    city, zip_code, county = rng.choice(CITIES)
    return {
        "mrn": f"B{MRN_BASE + n:09d}", "emr_num": f"M{MRN_BASE + n:08d}", "last_name": last, "first_name": first,
        "middle_name": rng.choice(MIDDLE_INITIALS), "prefix": "", "suffix": "", "pronouns": "",
        "name_key": f"{last},{first}".upper(), "birthdate": date(1934, 1, 1) + timedelta(days=rng.randint(0, 32500)),
        "birth_sex": sex, "legal_sex": "Male" if sex == "M" else "Female", "mothers_name": "", "vip": "",
        "vip_comment": "", "address": f"{rng.randint(100, 9899)} {rng.choice(STREETS)}", "city": city, "state": "FL",
        "zip": zip_code, "county": county, "country": "USA",
        "email": f"{first[0].lower()}.{last.lower().replace('-', '')}{n % 89}@marlowecoast.invalid",
        "phone": f"(305)555-01{n % 100:02d}", "phone_type": rng.choice(["Home", "Mobile"]),
    }


def _selection_file_1(db: Session, user: StaffUser) -> None:
    if db.scalar(select(func.count()).select_from(SelectionFile).where(SelectionFile.file_number == 1)):
        return
    created = _utc(datetime(2026, 8, 1, 8, 31))
    sf = SelectionFile(
        kind="selection", file_number=1, title="File number 2", compile_type="Patient",
        limit_type="Sampling of Accounts", limit_within="All", limit_count=45, compile_status="Compiled",
        compiled_by_id=user.id, compile_device="No Response",
        compile_started_at=_utc(datetime(2026, 8, 1, 8, 35)), compile_completed_at=_utc(datetime(2026, 8, 1, 8, 36)),
        total_count=0, accessible_count=0, created_by_id=user.id, created_at=created,
        updated_at=_utc(datetime(2026, 8, 1, 8, 36)),
    )
    db.add(sf)
    db.flush()
    facs = {f.mnemonic: f for f in db.scalars(select(Facility))}
    for i, mn in enumerate(["MCBV", "MCCH", "MCHL", "MCNG", "MCLU"]):
        db.add(SelectionFileFacility(selection_file_id=sf.id, facility_id=facs[mn].id, position=i, compiled_count=0))
    db.add(SelectionFileField(selection_file_id=sf.id, section="sort", seq=1, field_key="account_number", values=[]))
    db.add(SelectionFileField(
        selection_file_id=sf.id, section="data", seq=1, field_key="acct_ref_facility", operator="Exists", values=[],
    ))


def _patient_list(db: Session, user: StaffUser) -> None:
    exists = db.scalar(
        select(func.count()).select_from(SelectionFile)
        .where(SelectionFile.kind == "patient_list", SelectionFile.created_by_id == user.id)
    )
    if exists:
        return
    at = _utc(datetime(2026, 8, 1, 8, 49))
    provider = db.scalars(select(StaffUser).where(StaffUser.is_provider.is_(True)).order_by(StaffUser.name)).first()
    sf = SelectionFile(
        kind="patient_list", title="Patient List Criteria", from_reg_date=date(2026, 8, 18), compile_status="Compiled",
        compiled_by_id=user.id, compile_device="No Response", compile_started_at=at, compile_completed_at=at,
        total_count=0, accessible_count=0, last_accessed_at=at, created_by_id=user.id,
        created_at=_utc(datetime(2026, 8, 1, 8, 18)), updated_at=at,
    )
    db.add(sf)
    db.flush()
    rows: list[tuple[str, list[str]]] = [
        ("reg_type", ["LTCH"]),
        ("reg_service", ["ADOL", "BEH", "BEHIP"]),
        ("financial_class", ["Blue Cross Cost Based", "Capitation", "Champus"]),
    ]
    if provider is not None:
        rows.insert(0, ("attending_provider", [provider.mnemonic]))
    for i, (key, values) in enumerate(rows, start=1):
        db.add(SelectionFileField(selection_file_id=sf.id, section="data", seq=i, field_key=key, operator="In List", values=values))


def _statistics_criteria(db: Session, user: StaffUser) -> None:
    if db.scalar(select(func.count()).select_from(StatisticsCriteria).where(StatisticsCriteria.user_id == user.id)):
        return
    at = _utc(datetime(2026, 8, 1, 6, 29))
    db.add(StatisticsCriteria(
        user_id=user.id, from_date=FIRST_DAY, thru_date=date(2026, 7, 31), period="Daily", created_at=at, updated_at=at,
    ))


def seed_submission(db: Session) -> int:
    """Returns the number of statistical accounts created."""
    user = db.get(StaffUser, int(settings.current_user_id))
    if user is None:
        return 0
    _registration_services(db)
    created = _statistical_accounts(db)
    _selection_file_1(db, user)
    _patient_list(db, user)
    _statistics_criteria(db, user)
    db.flush()
    return created
