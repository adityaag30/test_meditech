"""Seed patients and accounts (idempotent: upsert by MRN / account number), plus the extra
Person Lookup staff."""

from __future__ import annotations

import random
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from zoneinfo import ZoneInfo

from app.models.patient import Account, Patient
from app.models.reference import Facility, StaffUser
from scripts.seeds.patient_data import (
    CITIES,
    DISPOSITIONS,
    EXTRA_STAFF,
    FIRST_NAMES_F,
    FIRST_NAMES_M,
    INSURERS,
    LAST_NAMES,
    MIDDLE_INITIALS,
    RECORDED_ACCOUNTS,
    REG_PROFILES,
    STREETS,
)
from sqlalchemy import select
from sqlalchemy.orm import Session

LOCAL = ZoneInfo("America/New_York")
GENERATED_PATIENTS = 640
GENERATED_FACILITIES = ["MCBV", "MCCH", "MCHL", "MCNG", "MCLU", "MCWB", "MCOM", "MCCHAMB", "MCHLAMB"]


def _utc(local: datetime) -> datetime:
    return local.replace(tzinfo=LOCAL).astimezone(timezone.utc).replace(tzinfo=None)


def _parse_local(text: str) -> datetime:
    return _utc(datetime.strptime(text, "%m/%d/%y %H:%M"))


def _patient(db: Session, cache: dict[str, Patient], **fields: object) -> Patient:
    mrn = str(fields["mrn"])
    p = cache.get(mrn)
    if p is None:
        p = Patient(**fields)
        db.add(p)
        cache[mrn] = p
    return p


def _account(db: Session, existing: set[str], **fields: object) -> None:
    if str(fields["account_number"]) in existing:
        return
    db.add(Account(**fields))
    existing.add(str(fields["account_number"]))


def seed_patients(db: Session) -> int:
    for mnemonic, name, initials, is_provider, device in EXTRA_STAFF:
        if db.scalars(select(StaffUser).where(StaffUser.mnemonic == mnemonic)).first() is None:
            db.add(StaffUser(mnemonic=mnemonic, name=name, initials=initials, is_provider=is_provider, default_device=device))

    facilities = {f.mnemonic: f for f in db.scalars(select(Facility))}
    patients = {p.mrn: p for p in db.scalars(select(Patient))}
    accounts = set(db.scalars(select(Account.account_number)))
    before = len(accounts)

    for row in RECORDED_ACCOUNTS:
        (acct, fac, reg, pclass, status, loc, loc_name, admit, disch, abs_status, fin, ins, client, dispo,
         last, first, born, sex, mrn, emr) = row
        p = _patient(
            db, patients, mrn=mrn, emr_num=emr, last_name=last, first_name=first,
            name_key=f"{last},{first}".upper(), birthdate=datetime.strptime(born, "%m/%d/%Y").date(),
            birth_sex=sex, legal_sex="Male" if sex == "M" else "Female",
        )
        admit_at = _parse_local(admit)
        _account(
            db, accounts, account_number=acct, patient=p, facility=facilities[fac], reg_type=reg,
            patient_class=pclass, status=status, location=loc, location_name=loc_name,
            initial_location=loc_name if reg == "IN" else "", room_bed="412-B" if reg == "IN" else "",
            admit_at=admit_at, discharge_at=_parse_local(disch), discharge_disposition=dispo,
            abs_status=abs_status, financial_class=fin, primary_insurance=ins, client=client,
            total_amount=None, created_at=admit_at, updated_at=_parse_local(disch),
        )

    _generate(db, patients, accounts, facilities)
    db.flush()
    return len(accounts) - before


def _generate(
    db: Session, patients: dict[str, Patient], accounts: set[str], facilities: dict[str, Facility]
) -> None:
    rng = random.Random(20260801)
    first_day = date(2025, 9, 1)
    span = (date(2026, 11, 30) - first_day).days
    acct_seq = 5000
    fin_classes = list(INSURERS)
    reg_weights = [("ER", 34), ("REF", 26), ("IN", 16), ("SDC", 9), ("RCR", 7), ("CLI", 8)]
    for n in range(GENERATED_PATIENTS):
        sex = rng.choice("MF")
        first = rng.choice(FIRST_NAMES_M if sex == "M" else FIRST_NAMES_F)
        last = rng.choice(LAST_NAMES)
        street = f"{rng.randint(100, 9899)} {rng.choice(STREETS)}"
        city, zip_code, county = rng.choice(CITIES)
        born = date(1932, 1, 1) + timedelta(days=rng.randint(0, 33000))
        mrn = f"B{10000 + n * 7:09d}"
        p = _patient(
            db, patients, mrn=mrn, emr_num=f"M{10000 + n * 7:08d}", last_name=last, first_name=first,
            middle_name=rng.choice(MIDDLE_INITIALS), name_key=f"{last},{first}".upper(), birthdate=born,
            birth_sex=sex, legal_sex="Male" if sex == "M" else "Female", address=street, city=city,
            state="FL", zip=zip_code, county=county, country="USA",
            email=f"{first[0].lower()}.{last.lower().replace('-', '')}{n % 97}@marlowecoast.invalid",
            phone=f"(305)555-01{n % 100:02d}", phone_type=rng.choice(["Home", "Mobile"]),
        )
        home_fac = rng.choice(GENERATED_FACILITIES)
        for _ in range(rng.choice([1, 1, 2, 2, 3, 4])):
            reg = rng.choices([r for r, _ in reg_weights], [w for _, w in reg_weights])[0]
            if home_fac.endswith("AMB") and reg in ("IN", "ER"):
                reg = "CLI"
            pclass, loc_suffix, loc_name, min_days, max_days = REG_PROFILES[reg]
            fac = facilities[home_fac]
            day = first_day + timedelta(days=rng.randint(0, span))
            admit_local = datetime(day.year, day.month, day.day, rng.randint(6, 21), rng.randint(0, 59))
            stay = timedelta(days=rng.randint(min_days, max_days), hours=rng.randint(0, 5), minutes=rng.randint(1, 59))
            in_house = reg == "IN" and day > date(2026, 11, 24)
            disch_local = None if in_house else admit_local + stay
            fin = rng.choice(fin_classes)
            acct_seq += rng.randint(3, 40)
            prefix = fac.acct_prefix
            admit_at = _utc(admit_local)
            disch_at = _utc(disch_local) if disch_local else None
            abs_status = "None" if in_house else rng.choice(["Final", "Final", "Final", "Ready", "None"])
            _account(
                db, accounts, account_number=f"{prefix}{acct_seq:0{12 - len(prefix)}d}", patient=p, facility=fac,
                reg_type=reg, patient_class=pclass, status="ADM" if in_house else ("DIS" if reg == "IN" else "DEP"),
                location=f"{prefix}.{loc_suffix}", location_name=loc_name,
                initial_location=loc_name if reg == "IN" else "",
                room_bed=f"{rng.randint(2, 6)}{rng.randint(10, 40)}-{rng.choice('AB')}" if reg == "IN" else "",
                admit_at=admit_at, discharge_at=disch_at,
                discharge_disposition="" if in_house else rng.choice(DISPOSITIONS),
                abs_status=abs_status, financial_class=fin, primary_insurance=INSURERS[fin],
                client="", total_amount=Decimal(rng.randint(8500, 4800000)) / 100,
                created_at=admit_at, updated_at=disch_at or admit_at,
            )
