"""Medical Records Management report prompts: the Scan Station and Application Database lookup
dictionaries, and a history of report runs by the HIM staff of Marlowe Coast Health."""

from __future__ import annotations

import random
from datetime import datetime, timedelta
from typing import Any

from app.models import Account, Dictionary, Facility, Patient, ReportRun, StaffUser
from sqlalchemy import select
from sqlalchemy.orm import Session

# Lookup-only dictionaries read by the prompts. The facility has no scan stations, application
# databases or scheduled reports defined (each lookup answers "No matches found").
LOOKUP_DICTIONARIES: dict[str, tuple[str, str, str]] = {
    "scan-station": ("Scan Station Dictionary", "Scan Station", "Scan Station Lookup"),
    "application-database": ("Application Database Dictionary", "Database", "Application Database Lookup"),
    "scheduled-report": ("Scheduled Report Dictionary", "Mnemonic", "Scheduled Reports Lookup"),
}

REPORT_KEYS = (
    "activity-log",
    "activity-by-acct",
    "folder-user",
    "scan-status",
    "transfer-perm",
    "forms-audit",
    "chart-doc-error",
    "mrm-parameters",
)

# HIM staff who run the MRM reports (signed-on user first).
RUNNERS = ("HBR4417", "JLO2208", "ROK3391", "MTH5520", "DPE6604", "CVA1187", "NAS3925")
SORT_BY = ("FOLDER NUM", "PATIENT NAME", "MED REC NUM", "ACCOUNT NUM", "DISCHARGE/SERVICE DATE", "LAST ACTIVITY")
FORMS = (("ADMIT", "CONSENT"), ("A", "M"), ("DISCH", "DISCH"), ("FACE", "FACE"), ("N", "Z"))
DESTINATIONS = ("Preview", "Preview", "Preview", "Print", "Download", "Archive")
RUNS_PER_REPORT = 9


def _seed_lookups(db: Session) -> None:
    for slug, (title, key, lookup) in LOOKUP_DICTIONARIES.items():
        if db.scalars(select(Dictionary).where(Dictionary.slug == slug)).first() is None:
            db.add(
                Dictionary(
                    slug=slug, title=title, key_label=key, lookup_title=lookup, versioned=False,
                    editable=False, has_facilities=False, numeric_keys=False,
                )
            )
    db.flush()


def _day(at: datetime, back: int) -> str:
    return (at - timedelta(days=back)).date().isoformat()


def _criteria(report: str, rng: random.Random, at: datetime, accounts: list[tuple[str, str]],
              users: list[str], facilities: list[str]) -> dict[str, Any]:
    span = rng.choice((1, 7, 14, 31))
    if report == "activity-log":
        by = rng.choice(("SCAN STATUS", "USER", "USER"))
        out: dict[str, Any] = {"activity_by": by, "from_date": _day(at, span), "thru_date": _day(at, 0)}
        if by == "USER":
            out["restrict_to"] = rng.sample(users, rng.randint(1, 3))
        return out
    if report == "activity-by-acct":
        mrn, number = rng.choice(accounts)
        return {"med_rec_num": mrn, "account_num": number}
    if report == "folder-user":
        kind = rng.choice(("FOLDER", "USER"))
        out = {
            "report_type": kind,
            "from_date": _day(at, span), "from_time": rng.choice(("07:00", "08:00", "00:00")),
            "thru_date": _day(at, 0), "thru_time": rng.choice(("07:45", "17:00", "23:59")),
            "include_trailer_summary": rng.choice(("Y", "N")),
        }
        if kind == "USER":
            out["restrict_to_user"] = rng.sample(users, rng.randint(1, 2))
        return out
    if report == "scan-status":
        return {"report_type": rng.choice(("SCAN FORMS", "ASSIGN FORM ID")), "sort_by": rng.choice(SORT_BY)}
    if report == "transfer-perm":
        return {
            "from_date": _day(at, span), "from_time": "07:00",
            "thru_date": _day(at, 0), "thru_time": rng.choice(("10:00", "18:00")),
        }
    if report == "forms-audit":
        mrn, number = rng.choice(accounts)
        lo_user, hi_user = sorted(rng.sample(users, 2))
        lo_form, hi_form = rng.choice(FORMS)
        return {
            "med_rec_num": mrn, "account_num": number,
            "from_date": _day(at, span), "thru_date": _day(at, 0),
            "from_user": lo_user, "thru_user": hi_user, "from_form": lo_form, "thru_form": hi_form,
        }
    if report == "chart-doc-error":
        return {"rows": [{"database": "ALL", "from_date": rng.choice(("BEGINNING", _day(at, span))), "thru_date": "END"}]}
    return {"facility": rng.choice(facilities)}


def seed_report_prompts(db: Session) -> int:
    """Idempotent: lookups by slug; runs only when no prompt run exists yet. Returns runs created."""
    _seed_lookups(db)
    existing = db.scalars(select(ReportRun.id).where(ReportRun.report.in_(REPORT_KEYS)).limit(1)).first()
    if existing is not None:
        return 0

    rng = random.Random(4417)
    staff = {u.mnemonic: u.id for u in db.scalars(select(StaffUser).where(StaffUser.mnemonic.in_(RUNNERS)))}
    runners = [m for m in RUNNERS if m in staff]
    users = sorted(staff)
    accounts = [
        (mrn, number)
        for mrn, number in db.execute(
            select(Patient.mrn, Account.account_number).join(Account, Account.patient_id == Patient.id)
            .order_by(Account.id).limit(120)
        )
    ]
    facilities = list(db.scalars(select(Facility.mnemonic).order_by(Facility.mnemonic)))
    if not runners or not accounts:
        return 0

    created = 0
    base = datetime(2026, 8, 1, 21, 0)
    for report in REPORT_KEYS:
        for _ in range(RUNS_PER_REPORT):
            at = base - timedelta(days=rng.randint(0, 150), hours=rng.randint(0, 10), minutes=rng.randint(0, 59))
            db.add(
                ReportRun(
                    report=report,
                    criteria=_criteria(report, rng, at, accounts, users, facilities),
                    destination=rng.choice(DESTINATIONS),
                    copies=1,
                    user_id=staff[rng.choice(runners)],
                    run_at=at,
                )
            )
            created += 1
    db.flush()
    return created
