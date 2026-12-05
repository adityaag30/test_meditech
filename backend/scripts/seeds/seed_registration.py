"""Seed Registration Management (idempotent): the recorded Harborline ER account, visit data /
insurances / registration type history for every account, and the home worklists."""

from __future__ import annotations

import random
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from app.models.patient import Account, Patient
from app.models.reference import Facility, StaffUser
from app.models.registration import (
    AccountInsurance,
    RegistrationTypeHistory,
    RegistrationVisit,
    RegistrationWorklist,
)
from sqlalchemy import select
from sqlalchemy.orm import Session

LOCAL = ZoneInfo("America/New_York")

# Home view worklists in tree order: (group mnemonic, group name, [(mnemonic, name)]).
WORKLISTS: list[tuple[str, str, list[tuple[str, str]]]] = [
    (".GENERAL", "General Worklists", [
        ("ACCT LIST", "Account List"), ("CANCELLED", "Cancelled"), ("CENSUS", "Census"),
        ("LOA", "Leave of Absence"), ("MAN LIST", "Manual List"), ("NO SHOW", "No Show Accounts"),
        ("HOLD QUEUE", "Hold Queue Orders"), ("RECENT", "Recently Accessed"), ("SCHED LIST", "Scheduled List"),
        ("SEL FILE", "Selection File"),
    ]),
    (".DAILY", "Daily Worklists", [
        ("PRE PHONE", "Pre Phone Worklist"), ("PRE SCH ACCT", "PRE/SCH Account List"),
        ("PRE SCH VENDOR", "PRE/SCH Account List VENDOR"), ("FC IP ROUND V2", "FC/IP Rounding v2"),
        ("NOA", "NOA Worklist---"), ("NOA SEC INS", "NOA - Secondary Insurance List"),
        ("REG ACCT", "REG Account List"), ("DAILY REG", "Daily Registration List"), ("GFE", "GFE Accounts"),
        ("THERAPY CAP", "Therapy Cap Account List"), ("EMAIL POST", "Email Capture - Post accts"),
        ("EMAIL PRE", "Email Capture - Pre accts"), ("POC SCHED", "Point of Care Scheduler"),
    ]),
]

REASONS = [
    "Chest tightness", "Abdominal pain", "Shortness of breath", "Fall at home", "Fever and cough",
    "Lab work", "Follow up visit", "Laceration left hand", "Back pain", "Dizziness", "Infusion therapy",
    "Annual physical", "Scheduled procedure", "Headache", "Ankle injury",
]
SERVICES = {"IN": ["MED", "SUR", "CAR", "ORT"], "SDC": ["SUR", "GI"], "RCR": ["ONC", "INF"]}
PRIORITY = {"ER": "EM", "IN": "UR", "SDC": "EL", "REF": "EL", "RCR": "EL", "CLI": "EL"}
SOURCE = {"ER": ["CR", "PR", "TA"], "IN": ["ER", "PR", "CR"]}
RELATIONSHIPS = ["SELF/SAME AS PATIENT"] * 6 + ["SPOUSE", "PARENT", "CHILD"]
GUARANTOR_FIRST = ["Maren", "Theo", "Lydia", "Owen", "Celia", "Rowan", "Imogen", "Felix"]

FPOC_DEFAULT = {"accessibility_needs": "No", "advance_directive": "No", "advance_directive_absent": "Does not wish to execute"}


def _utc(local: datetime) -> datetime:
    return local.replace(tzinfo=LOCAL).astimezone(timezone.utc).replace(tzinfo=None)


def _recorded_account(db: Session) -> None:
    """The Harborline ER account opened in the recording (fictional patient, recorded id shapes)."""
    if db.scalars(select(Account).where(Account.account_number == "D00000006670")).first() is not None:
        return
    patient = db.scalars(select(Patient).where(Patient.mrn == "B000003708")).first()
    if patient is None:
        patient = Patient(
            mrn="B000003708", emr_num="M00003738", last_name="Ashworth", first_name="Edmund",
            name_key="ASHWORTH,EDMUND", birthdate=datetime(1992, 1, 21).date(), birth_sex="M", legal_sex="Male",
            address="418 Saltmarsh Ln", city="Harborline", state="FL", zip="33136", county="Port Ellis",
            country="USA", email="e.ashworth@marlowecoast.invalid", phone="(305)555-0134", phone_type="Home",
        )
        db.add(patient)
    facility = db.scalars(select(Facility).where(Facility.mnemonic == "MCHL")).one()
    admit = _utc(datetime(2026, 8, 1, 4, 7))
    db.add(Account(
        account_number="D00000006670", patient=patient, facility=facility, reg_type="ER", patient_class="ER",
        status="REG", location="D.ED", location_name="EMERGENCY DEPARTMENT", admit_at=admit,
        abs_status="None", financial_class="PPO", primary_insurance="TIDEWATER HEALTH PPO",
        last_accessed_at=_utc(datetime(2026, 8, 1, 13, 50)), created_at=admit, updated_at=_utc(datetime(2026, 8, 1, 13, 50)),
    ))
    db.flush()


def _seed_worklists(db: Session) -> int:
    existing = set(db.scalars(select(RegistrationWorklist.mnemonic)))
    added = 0
    for group_seq, (group, group_name, lists) in enumerate(WORKLISTS):
        for seq, (mnemonic, name) in enumerate(lists):
            if mnemonic in existing:
                continue
            db.add(RegistrationWorklist(
                mnemonic=mnemonic, name=name, group_mnemonic=group, group_name=group_name,
                group_seq=group_seq, seq=seq,
            ))
            added += 1
    return added


def _visit(rng: random.Random, a: Account, p: Patient, providers: list[StaffUser]) -> RegistrationVisit:
    recorded = a.account_number == "D00000006670"
    provider = providers[a.id % len(providers)]
    relationship = "SELF/SAME AS PATIENT" if recorded else rng.choice(RELATIONSHIPS)
    self_guar = relationship.startswith("SELF")
    guar_name = f"{p.last_name},{p.first_name}" if self_guar else f"{p.last_name},{rng.choice(GUARANTOR_FIRST)}"
    in_house = a.discharge_at is None
    fpoc = dict(FPOC_DEFAULT)
    if not recorded and rng.random() < 0.15:
        fpoc.update(accessibility_needs="Yes", accessibility_needs_detail=rng.choice(
            ["Wheelchair", "Hearing impaired", "Low vision", "Service animal"]))
    if not recorded and rng.random() < 0.3:
        fpoc.update(advance_directive="Yes", advance_directive_absent="")
    return RegistrationVisit(
        account_id=a.id,
        admit_provider_id=provider.id if a.reg_type == "IN" else None,
        attending_provider_id=provider.id if a.reg_type in ("IN", "SDC") else None,
        emergency_provider_id=provider.id if a.reg_type == "ER" else None,
        service=rng.choice(SERVICES[a.reg_type]) if a.reg_type in SERVICES else "",
        admission_priority=PRIORITY.get(a.reg_type, "EL"),
        admission_source="CR" if recorded else rng.choice(SOURCE.get(a.reg_type, ["PR"])),
        critical_access_account="",
        reason_for_visit="sick" if recorded else rng.choice(REASONS),
        visit_comment="",
        special_indicators="None",
        other_names="",
        conf_comm_addr="N",
        restrictions="",
        temp_loc="",
        confidential="",
        acct_status="New" if in_house or recorded else rng.choice(["Billed", "Billed", "Final Billed", "Unbilled"]),
        guarantor_number=f"GN{4204 + (a.id * 37) % 90000:08d}" if not recorded else "GN00004204",
        guarantor_name=guar_name.upper(),
        guarantor_address=p.address,
        guarantor_city=p.city.upper(),
        guarantor_state=p.state,
        guarantor_zip=p.zip,
        guarantor_phone=p.phone,
        guarantor_email=p.email if self_guar else "",
        guarantor_relationship=relationship,
        fpoc=fpoc,
        created_at=a.created_at,
        updated_at=a.updated_at,
    )


def _history(a: Account, provider: StaffUser | None) -> list[RegistrationTypeHistory]:
    rows = []
    reg_at = a.admit_at
    if a.reg_type == "IN" and a.id % 3 == 0:
        er_end = reg_at + timedelta(hours=3, minutes=a.id % 50)
        rows.append(RegistrationTypeHistory(
            account_id=a.id, reg_type="ER", reg_at=reg_at, dis_at=er_end,
            location=a.location.split(".")[0] + ".ED", attending_provider_id=provider.id if provider else None,
        ))
        reg_at = er_end
    rows.append(RegistrationTypeHistory(
        account_id=a.id, reg_type=f"{a.status} {a.reg_type}", reg_at=reg_at, dis_at=a.discharge_at,
        location=a.location, attending_provider_id=provider.id if provider else None,
    ))
    return rows


def seed_registration(db: Session) -> int:
    _recorded_account(db)
    worklists = _seed_worklists(db)
    providers = list(db.scalars(select(StaffUser).where(StaffUser.is_provider.is_(True)).order_by(StaffUser.mnemonic)))
    if not providers:
        return worklists
    have_visit = set(db.scalars(select(RegistrationVisit.account_id)))
    have_ins = set(db.scalars(select(AccountInsurance.account_id)))
    have_hist = set(db.scalars(select(RegistrationTypeHistory.account_id)))
    rng = random.Random(20260801)
    added = 0
    for a, p in db.execute(select(Account, Patient).join(Patient).order_by(Account.id)).all():
        provider = providers[a.id % len(providers)]
        if a.id not in have_visit:
            db.add(_visit(rng, a, p, providers))
            added += 1
        if a.id not in have_ins:
            subscriber = f"{p.last_name},{p.first_name}".upper()
            if a.account_number == "D00000006670":
                policy = "56790"
            elif a.primary_insurance == "SYSTEM ASSIGNED CODE":
                policy, subscriber = "", ""
            else:
                policy = f"{(a.id * 7919) % 900000 + 10000}"
            db.add(AccountInsurance(account_id=a.id, seq=1, insurance=a.primary_insurance, subscriber=subscriber,
                                    policy_number=policy))
            if a.primary_insurance != "SYSTEM ASSIGNED CODE" and (a.id % 4 == 0 or a.account_number == "D00000006670"):
                db.add(AccountInsurance(account_id=a.id, seq=2, insurance="SYSTEM ASSIGNED CODE"))
        if a.id not in have_hist:
            attending = provider if a.reg_type in ("ER", "IN", "SDC") else None
            db.add_all(_history(a, attending))
    db.flush()
    return added + worklists
