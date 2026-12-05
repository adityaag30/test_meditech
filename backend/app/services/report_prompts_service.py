"""Medical Records Management report prompts: criteria validation and run records.

Runs are stored in the shared report-request table (`report_runs`, model `ReportRun`)
under short report keys, next to the CC Exclusion and GEMs report requests.
"""

from __future__ import annotations

import datetime as dt
from typing import Any

from fastapi import HTTPException, status
from pydantic import ValidationError
from sqlalchemy import and_, or_, select
from sqlalchemy.orm import Session

from app.models import (
    Account,
    Dictionary,
    DictionaryEntry,
    Facility,
    Patient,
    ReportRun,
    StaffUser,
)
from app.schemas.report_prompts import (
    CRITERIA_MODELS,
    ChartDocumentCriteria,
    ReportPromptRunCreate,
)
from app.services.grouper_routines_service import create_report_run
from app.services.keyset import decode_cursor, encode_cursor

# Required prompt fields (field → screen label), in screen order.
REQUIRED: dict[str, list[tuple[str, str]]] = {
    "activity-log": [("from_date", "From Date"), ("thru_date", "Thru Date")],
    "activity-by-acct": [("account_num", "Account Num")],
    "folder-user": [
        ("from_date", "From Date"),
        ("from_time", "From Time"),
        ("thru_date", "Thru Date"),
        ("thru_time", "Thru Time"),
    ],
    "scan-status": [("report_type", "Report Type"), ("sort_by", "Sort by")],
    "transfer-perm": [
        ("from_date", "From Date"),
        ("from_time", "From Time"),
        ("thru_date", "Thru Date"),
        ("thru_time", "Thru Time"),
    ],
    "forms-audit": [
        ("account_num", "Account Num"),
        ("from_date", "From Date"),
        ("thru_date", "Thru Date"),
        ("from_user", "From User"),
        ("thru_user", "Thru User"),
        ("from_form", "From Form"),
        ("thru_form", "Thru Form"),
    ],
    "chart-doc-error": [],
    "mrm-parameters": [],
}

# Ranges whose Thru value may not sort before the From value: (from, thru, message).
RANGES: list[tuple[str, str, str]] = [
    ("from_date", "thru_date", "Thru Date cannot be before From Date."),
    ("from_user", "thru_user", "Thru User cannot be before From User."),
    ("from_form", "thru_form", "Thru Form cannot be before From Form."),
]

SCAN_STATION_DICTIONARY = "scan-station"
APPLICATION_DATABASE_DICTIONARY = "application-database"


def _invalid(message: str, fields: list[str] | None = None) -> HTTPException:
    detail: str | dict[str, Any] = {"message": message, "fields": fields} if fields else message
    return HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail)


def missing_message(count: int) -> str:
    return "1 required field is missing!" if count == 1 else f"{count} required fields are missing!"


def _entry_exists(db: Session, slug: str, mnemonic: str) -> bool:
    found = db.scalars(
        select(DictionaryEntry.id)
        .join(Dictionary, Dictionary.id == DictionaryEntry.dictionary_id)
        .where(Dictionary.slug == slug, DictionaryEntry.version == "", DictionaryEntry.mnemonic == mnemonic)
        .limit(1)
    ).first()
    return found is not None


def _check_account(db: Session, criteria: dict[str, Any]) -> None:
    mrn = (criteria.get("med_rec_num") or "").strip()
    number = (criteria.get("account_num") or "").strip()
    patient: Patient | None = None
    if mrn:
        patient = db.scalars(select(Patient).where(Patient.mrn == mrn)).first()
        if patient is None:
            raise _invalid("Not a valid med rec #")
    if number:
        account = db.scalars(select(Account).where(Account.account_number == number)).first()
        if account is None or (patient is not None and account.patient_id != patient.id):
            raise _invalid("Not a valid account #")
        criteria["med_rec_num"] = mrn or account.patient.mrn


def _check_users(db: Session, mnemonics: list[str]) -> None:
    if not mnemonics:
        return
    known = set(db.scalars(select(StaffUser.mnemonic).where(StaffUser.mnemonic.in_(mnemonics))))
    unknown = [m for m in mnemonics if m not in known]
    if unknown:
        raise _invalid(f"{unknown[0]} is not a valid user.")


def _check_chart_rows(db: Session, criteria: ChartDocumentCriteria) -> None:
    if not criteria.rows:
        raise _invalid(missing_message(3), ["Database", "From Date", "Thru Date"])
    for row in criteria.rows:
        if row.database != "ALL" and not _entry_exists(db, APPLICATION_DATABASE_DICTIONARY, row.database):
            raise _invalid(f"{row.database} is not a valid database.")
        for value, special in ((row.from_date, "BEGINNING"), (row.thru_date, "END")):
            if value != special and not _is_iso_date(value):
                raise _invalid(f"{value} is not a valid date.")
        if _is_iso_date(row.from_date) and _is_iso_date(row.thru_date) and row.thru_date < row.from_date:
            raise _invalid("Thru Date cannot be before From Date.")


def _is_iso_date(text: str) -> bool:
    try:
        dt.date.fromisoformat(text)
    except ValueError:
        return False
    return len(text) == 10


def validate(db: Session, report: str, raw: dict[str, Any]) -> dict[str, Any]:
    """Validated, normalized criteria of one report; 422 with the prompt's message otherwise."""
    model = CRITERIA_MODELS[report]
    try:
        parsed = model.model_validate(raw)
    except ValidationError as exc:
        first = exc.errors()[0]
        field = ".".join(str(p) for p in first["loc"])
        raise _invalid(f"{field}: {first['msg']}") from exc
    criteria = parsed.model_dump(exclude_none=True)
    for key, value in list(criteria.items()):
        if isinstance(value, str):
            criteria[key] = value.strip()
            if not criteria[key]:
                del criteria[key]

    missing = [label for field, label in REQUIRED[report] if not criteria.get(field)]
    if missing:
        raise _invalid(missing_message(len(missing)), missing)
    for lo, hi, message in RANGES:
        if criteria.get(lo) and criteria.get(hi):
            # Dates compare with their times (From 01/05/26 1000 → Thru 01/05/26 0700 is backwards).
            start = (criteria[lo], criteria.get("from_time", "")) if lo == "from_date" else (criteria[lo], "")
            end = (criteria[hi], criteria.get("thru_time", "")) if hi == "thru_date" else (criteria[hi], "")
            if start > end:
                raise _invalid(message)

    if "account_num" in model.model_fields:
        _check_account(db, criteria)
    if report == "activity-log":
        restrict = criteria.get("restrict_to", [])
        if restrict and criteria.get("activity_by") == "USER":
            _check_users(db, restrict)
        elif restrict and criteria.get("activity_by") == "SCANNER":
            bad = [m for m in restrict if not _entry_exists(db, SCAN_STATION_DICTIONARY, m)]
            if bad:
                raise _invalid(f"{bad[0]} is not a valid scan station.")
        elif restrict:
            raise _invalid("Restrict to is only available for Activity by SCANNER or USER.")
    if report == "folder-user":
        _check_users(db, criteria.get("restrict_to_user", []))
    if report == "chart-doc-error" and isinstance(parsed, ChartDocumentCriteria):
        _check_chart_rows(db, parsed)
    if report == "mrm-parameters" and criteria.get("facility"):
        if db.scalars(select(Facility.id).where(Facility.mnemonic == criteria["facility"])).first() is None:
            raise _invalid(f"{criteria['facility']} is not a valid facility.")
    return criteria


def records_found(run: ReportRun) -> int:
    """Records a run selects. The scanning, folder, form-audit and MRM parameter records these
    reports read are not kept in this database, so every run selects none."""
    return 0


def run_out(db: Session, run: ReportRun) -> dict[str, Any]:
    user = db.get(StaffUser, run.user_id)
    return {
        "id": run.id,
        "report": run.report,
        "criteria": run.criteria,
        "destination": run.destination,
        "copies": run.copies,
        "run_by": user.mnemonic if user else "",
        "run_at": run.run_at,
        "records_found": records_found(run),
    }


def create_run(db: Session, report: str, body: ReportPromptRunCreate) -> dict[str, Any]:
    criteria = validate(db, report, body.criteria)
    run = create_report_run(db, report, criteria, body.destination, body.copies)
    return run_out(db, run)


def list_runs(db: Session, report: str, cursor: str | None, limit: int) -> dict[str, Any]:
    """Runs of one report, newest first, keyset on (run_at, id) — index ix_report_runs_report_run_at."""
    stmt = select(ReportRun).where(ReportRun.report == report)
    after = decode_cursor(cursor, 2)
    if after is not None:
        at = dt.datetime.fromisoformat(str(after[0]))
        stmt = stmt.where(
            or_(ReportRun.run_at < at, and_(ReportRun.run_at == at, ReportRun.id < int(after[1])))
        )
    rows = list(db.scalars(stmt.order_by(ReportRun.run_at.desc(), ReportRun.id.desc()).limit(limit + 1)))
    more = len(rows) > limit
    rows = rows[:limit]
    users = {
        u.id: u.mnemonic
        for u in db.scalars(select(StaffUser).where(StaffUser.id.in_({r.user_id for r in rows})))
    }
    items = [
        {
            "id": r.id,
            "report": r.report,
            "criteria": r.criteria,
            "destination": r.destination,
            "copies": r.copies,
            "run_by": users.get(r.user_id, ""),
            "run_at": r.run_at,
            "records_found": records_found(r),
        }
        for r in rows
    ]
    next_cursor = encode_cursor([rows[-1].run_at.isoformat(), rows[-1].id]) if more and rows else None
    return {"items": items, "next_cursor": next_cursor}
