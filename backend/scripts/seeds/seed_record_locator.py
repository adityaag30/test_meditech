"""Seed the HIM Record Locator: its lookup dictionaries (locations, chart request reasons, services),
the recorded patients, and paper record portions with sign-out and request histories. Idempotent:
dictionary entries upsert by mnemonic, patients by MRN; portions / sign-outs / requests are generated
deterministically once (skipped when portions already exist)."""

from __future__ import annotations

import random
from datetime import date, datetime, time, timedelta
from typing import Any

from app.models import Account, Dictionary, DictionaryEntry, Facility, Patient, StaffUser
from app.models.record_locator import RecordPortion, RecordRequest, RecordSignout
from scripts.seeds.seed_dictionaries import _EntrySeeder
from sqlalchemy import func, select
from sqlalchemy.orm import Session

SETUP = "03/09/26 09:15"
SETUP_USER = "Okafor,Renata"

# slug: (title, key label, lookup title)
DICTIONARIES = {
    "location": ("MIS Location Dictionary", "Location", "Location Lookup"),
    "chart-request-reason": ("HIM Chart Request Reason Dictionary", "Chart Request Reason", "Chart Request Reason Lookup"),
    "service": ("ADM Service Dictionary", "Service", "Service Lookup"),
}

# (name, mnemonic, type) — inpatient units of the recording plus the HIM departments portions go to.
LOCATIONS = [
    ("1 CARDIAC CATH LAB HOLD", "J.CCLH", "Inpatient"),
    ("1 CVICU", "W.ICUB", "Inpatient"),
    ("1 ED INPATIENT HOLDING", "J.EDHIP", "Inpatient"),
    ("1 ICU", "W.ICUA", "Inpatient"),
    ("1 NEURO ICU", "W.ICUC", "Inpatient"),
    ("1 PACU INPATIENT HOLD", "J.PACUHIP", "Inpatient"),
    ("1 SOUTH PCU", "W.1S", "Inpatient"),
    ("2 CARDIOVASCULAR ICU", "J.2E", "Inpatient"),
    ("2 CV INTENSIVE CARE UNIT", "D.2CT", "Inpatient"),
    ("2 EAST NEONATAL INTENSIVE", "K.NICU", "Inpatient"),
    ("2 EAST NURSERY", "K.NSY", "Inpatient"),
    ("2 EAST WOMENS CENTER", "K.2E", "Inpatient"),
    ("2 INTENSIVE CARE UNIT", "J.ICU", "Inpatient"),
    ("2 INTERMEDIATE CARE UNIT", "H.2N", "Inpatient"),
    ("2 LABOR AND DELIVERY", "K.LD", "Inpatient"),
    ("2 NORTH SURGERY ORTHO", "W.2N", "Inpatient"),
    ("2 NORTH WEST PCU", "W.2NW", "Inpatient"),
    ("2 SOUTH MED SURG TEL", "H.2S", "Inpatient"),
    ("2 SOUTH SURG ORTHO", "W.2S", "Inpatient"),
    ("HIM FILE ROOM", "HIM.FR", "Department"),
    ("HIM RELEASE OF INFORMATION", "HIM.ROI", "Department"),
    ("QUALITY MANAGEMENT", "QM", "Department"),
    ("RISK MANAGEMENT", "RM", "Department"),
    ("CANCER REGISTRY", "CR", "Department"),
    ("OUTPATIENT IMAGING CENTER", "O.IMG", "Outpatient"),
    ("WOUND CARE OUTPATIENT", "O.WCO", "Outpatient"),
]
REASONS = [
    ("Government Audit", "GA"), ("Medicare", "MCR"), ("OCR", "OCR"), ("Organ Procurement", "OP"),
    ("Other", "OTH"), ("Peer Review", "PR"), ("State Reporting", "SR"),
]
SERVICES = [
    ("CARDIOLOGY", "CAR"), ("GENERAL SURGERY", "SUR"), ("HOSPICE", "HSP"), ("INTERNAL MEDICINE", "MED"),
    ("NEUROLOGY", "NEU"), ("NURSERY", "NUR"), ("OBSTETRICS", "OB"), ("ONCOLOGY", "ONC"),
    ("ORTHOPEDICS", "ORT"), ("PEDIATRICS", "PED"),
]
# Recorded patients the desktop shows, with fictional names (same MRN / EMR shapes).
PATIENTS = [
    ("B000000823", "M00000825", "Mercer", "Mabry", "F", date(1977, 9, 9)),
    ("B000002138", "M00002140", "Scarbrough", "Corwin", "M", date(1985, 1, 31)),
    ("B000000985", "M00000987", "Delacroix", "Unity", "M", date(1980, 1, 1)),
]
# Patients of the recording whose record has no portions on file (Portion Lookup "No matches found").
NO_PORTIONS = {"B000000985"}
COMMENTS = [
    "", "", "", "Peer review packet", "Coding query follow-up", "Physician completion", "Quality abstraction",
    "Release of information", "Tumor registry abstraction", "Utilization review", "Legal hold copy",
]
PORTION_EXTRAS = {"IN": ["Volume 2", "Fetal Monitor Strips"], "ER": ["Films"], "SDC": ["Films"]}
RNG_SEED = 20260805


def _dictionary(db: Session, slug: str) -> Dictionary:
    d = db.scalars(select(Dictionary).where(Dictionary.slug == slug)).first()
    if d is None:
        title, key, lookup = DICTIONARIES[slug]
        d = Dictionary(
            slug=slug, title=title, key_label=key, lookup_title=lookup, versioned=False, editable=False,
            has_facilities=False, edit_controls=None, numeric_keys=False, version_dictionary=None,
        )
        db.add(d)
        db.flush()
    return d


def _seed_lookups(db: Session) -> dict[str, list[DictionaryEntry]]:
    users = {u.name: u for u in db.scalars(select(StaffUser))}
    facilities = {f.mnemonic: f for f in db.scalars(select(Facility))}
    s = _EntrySeeder(db, {"users": users, "facilities": facilities})

    def new(mnemonic: str, name: str) -> list[tuple[Any, ...]]:
        return [(SETUP, "new", "Main", SETUP_USER, {"mnemonic": mnemonic, "active": True, "name": name})]

    loc = _dictionary(db, "location")
    reason = _dictionary(db, "chart-request-reason")
    service = _dictionary(db, "service")
    return {
        "locations": [
            s.entry(loc, m, n, category=kind, source="Customer", history=new(m, n)) for n, m, kind in LOCATIONS
        ],
        "reasons": [s.entry(reason, m, n, source="Customer", history=new(m, n)) for n, m in REASONS],
        "services": [s.entry(service, m, n, source="Customer", history=new(m, n)) for n, m in SERVICES],
    }


def _seed_patients(db: Session) -> None:
    for i, (mrn, emr, last, first, sex, born) in enumerate(PATIENTS):
        if db.scalars(select(Patient).where(Patient.mrn == mrn)).first() is not None:
            continue
        db.add(
            Patient(
                mrn=mrn, emr_num=emr, last_name=last, first_name=first, middle_name="", name_key=f"{last},{first}".upper(),
                birthdate=born, birth_sex=sex, legal_sex="Male" if sex == "M" else "Female",
                address=f"{210 + i * 37} Harbor View Dr", city="Marlowe Bay", state="FL", zip="33180", county="Seaview",
                country="USA", email=f"{first[0].lower()}.{last.lower()}@marlowecoast.invalid",
                phone=f"(305)555-01{60 + i:02d}", phone_type="Home",
            )
        )
    db.flush()


def _at(day: date, rng: random.Random) -> datetime:
    """A working-hours UTC timestamp on `day` (07:00–17:59 Eastern ≈ 11:00–22:59 UTC)."""
    return datetime.combine(day, time(rng.randint(11, 22), rng.randint(0, 59)))


def _generate(db: Session, lookups: dict[str, list[DictionaryEntry]]) -> int:
    rng = random.Random(RNG_SEED)
    end = date(2026, 12, 4)
    staff = list(db.scalars(select(StaffUser).order_by(StaffUser.id)))
    by_name = {e.name: e for e in lookups["locations"]}
    file_room = by_name["HIM FILE ROOM"]
    units = [e for e in lookups["locations"] if e.category == "Inpatient"]
    departments = [e for e in lookups["locations"] if e.category == "Department" and e.id != file_room.id]
    portions: list[RecordPortion] = []
    accounts = db.execute(
        select(Account, Patient.mrn).join(Patient, Patient.id == Account.patient_id).order_by(Account.id)
    ).all()
    recorded = {"B000000820", "B000000823", "B000002138"}
    for account, mrn in accounts:
        if mrn in NO_PORTIONS or (mrn not in recorded and rng.random() > 0.72):
            continue
        visit = account.admit_at.date()
        filed = (account.discharge_at or account.admit_at).date() + timedelta(days=rng.randint(1, 4))
        kinds = ["Chart"] + [k for k in PORTION_EXTRAS.get(account.reg_type, []) if rng.random() < 0.18]
        for kind in kinds:
            stamp = _at(min(filed, end), rng)
            portions.append(
                RecordPortion(
                    patient_id=account.patient_id, account_id=account.id, portion_type=kind,
                    perm_location_id=file_room.id if filed <= end and rng.random() < 0.65 else None,
                    perm_from_date=filed if filed <= end else None,
                    perm_comment=f"Shelf {rng.choice('ABCDEF')}-{rng.randint(1, 40)}" if rng.random() < 0.4 else "",
                    created_at=datetime.combine(visit, time(12, 0)), updated_at=stamp,
                )
            )
    # Patient-level chart folders for the recorded patients registered without a visit here.
    for mrn in ("B000000823", "B000002138"):
        patient = db.scalars(select(Patient).where(Patient.mrn == mrn)).one()
        if not any(a.patient_id == patient.id for a, _ in accounts):
            for kind in ("Chart", "Films"):
                portions.append(
                    RecordPortion(
                        patient_id=patient.id, account_id=None, portion_type=kind, perm_location_id=file_room.id,
                        perm_from_date=date(2025, 10, 6), perm_comment="", created_at=datetime(2025, 10, 6, 14, 5),
                        updated_at=datetime(2025, 10, 6, 14, 5),
                    )
                )
    db.add_all(portions)
    db.flush()

    reasons = lookups["reasons"]
    for portion in portions:
        start = portion.perm_from_date or portion.created_at.date()
        if start >= end or rng.random() > 0.5:
            continue
        day = start
        for _ in range(rng.choice([1, 1, 1, 2, 2, 3])):
            day = day + timedelta(days=rng.randint(2, 60))
            if day >= end:
                break
            to_user = rng.random() < 0.3
            out_at = _at(day, rng)
            back_day = day + timedelta(days=rng.randint(1, 21))
            still_out = back_day >= end or rng.random() < 0.12
            if rng.random() < 0.35:
                db.add(
                    RecordRequest(
                        portion_id=portion.id, patient_id=portion.patient_id, requester_id=rng.choice(staff).id,
                        location_id=None if to_user else rng.choice(units + departments).id,
                        reason_id=rng.choice(reasons).id, priority=rng.choice([1, 2, 2, 3, 3, 3, 4, 5]),
                        date_needed=day, comment=rng.choice(COMMENTS), status="Filled",
                        requested_by_id=rng.choice(staff).id, requested_at=out_at - timedelta(days=rng.randint(1, 5)),
                        closed_at=out_at, closed_by_id=rng.choice(staff).id,
                    )
                )
            db.add(
                RecordSignout(
                    portion_id=portion.id, patient_id=portion.patient_id,
                    location_id=None if to_user else rng.choice(units + departments).id,
                    user_id=rng.choice(staff).id if to_user else None, date_out=day, comment=rng.choice(COMMENTS),
                    signed_out_by_id=rng.choice(staff).id, signed_out_at=out_at,
                    returned_at=None if still_out else _at(back_day, rng),
                    returned_by_id=None if still_out else rng.choice(staff).id,
                )
            )
            if still_out:
                break
            day = back_day
        # Open and cancelled requests for portions on file.
        if rng.random() < 0.12:
            needed = min(end + timedelta(days=rng.randint(-20, 14)), date(2026, 12, 18))
            asked = _at(min(needed - timedelta(days=rng.randint(2, 10)), end), rng)
            cancelled = rng.random() < 0.35
            db.add(
                RecordRequest(
                    portion_id=portion.id, patient_id=portion.patient_id, requester_id=rng.choice(staff).id,
                    location_id=rng.choice(units + departments).id if rng.random() < 0.7 else None,
                    reason_id=rng.choice(reasons).id, priority=rng.choice([1, 2, 3, 3, 4, 5]), date_needed=needed,
                    comment=rng.choice(COMMENTS), status="Cancelled" if cancelled else "Pending",
                    requested_by_id=rng.choice(staff).id, requested_at=asked,
                    closed_at=asked + timedelta(days=1) if cancelled else None,
                    closed_by_id=rng.choice(staff).id if cancelled else None,
                )
            )
    db.flush()
    return len(portions)


def seed_record_locator(db: Session) -> int:
    """Returns the number of record portions created."""
    lookups = _seed_lookups(db)
    _seed_patients(db)
    if db.scalar(select(func.count()).select_from(RecordPortion)):
        db.commit()
        return 0
    created = _generate(db, lookups)
    db.commit()
    return created
