"""Submission Management Desktop: the user's Patient List Criteria, the worklist Home tree and the
account lists (Patient List Criteria, Recently Accessed, Selection File)."""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from sqlalchemy.sql.elements import ColumnElement

from app.models import (
    Account,
    Dictionary,
    DictionaryEntry,
    Patient,
    SelectionFile,
    SelectionFileAccount,
)
from app.services import selection_file_service as files
from app.services.dictionary_service import utcnow
from app.services.keyset import decode_cursor, encode_cursor
from app.services.reference_service import current_user

PATIENT_LIST = "patient_list"
# Form list → (data field, operator); the location list's operator depends on the location mode.
LIST_FIELDS = {
    "attending_providers": "attending_provider",
    "patient_classes": "patient_class",
    "registration_types": "reg_type",
    "registration_statuses": "reg_status",
    "registration_services": "reg_service",
    "abs_financial_classes": "financial_class",
    "abstract_statuses": "abs_status",
    "locations": "location",
    "assigned_users": "assigned_user",
    "worklist_statuses": "worklist_status",
}
LIST_TITLES = {"patient-list": "Patient List Criteria", "recently-accessed": "Recently Accessed", "selection-file": "Selection File"}


def _patient_list(db: Session, create: bool) -> SelectionFile | None:
    user = current_user(db)
    sf = db.scalars(
        select(SelectionFile).where(SelectionFile.kind == PATIENT_LIST, SelectionFile.created_by_id == user.id)
    ).first()
    if sf is None and create:
        now = utcnow()
        sf = SelectionFile(kind=PATIENT_LIST, title="Patient List Criteria", created_by_id=user.id, created_at=now, updated_at=now)
        db.add(sf)
    return sf


def get_criteria(db: Session) -> dict[str, Any]:
    sf = _patient_list(db, create=False)
    out: dict[str, Any] = {k: [] for k in LIST_FIELDS}
    out.update(
        facilities=[], location_mode="all", from_total_charges=None, thru_total_charges=None,
        from_reg_date=None, thru_reg_date=None, from_discharge_date=None, thru_discharge_date=None,
        compiled_at=None, account_count=None,
    )
    if sf is None:
        return out
    out.update(
        facilities=[f.facility.mnemonic for f in sf.facilities],
        from_reg_date=sf.from_reg_date, thru_reg_date=sf.thru_reg_date,
        from_discharge_date=sf.from_discharge_date, thru_discharge_date=sf.thru_discharge_date,
        compiled_at=sf.compile_completed_at, account_count=sf.accessible_count,
    )
    by_field = {v: k for k, v in LIST_FIELDS.items()}
    for r in sf.fields:
        if r.field_key == "total_charges":
            out["from_total_charges"] = r.from_value or None
            out["thru_total_charges"] = r.thru_value or None
        elif r.field_key in by_field:
            out[by_field[r.field_key]] = list(r.values or [])
            if r.field_key == "location":
                out["location_mode"] = "selected" if r.operator == "In List" else "all"
    return out


def _date_conds(body: dict[str, Any]) -> list[ColumnElement[bool]]:
    conds: list[ColumnElement[bool]] = []
    day = timedelta(days=1)
    if body.get("from_reg_date"):
        conds.append(Account.admit_at >= datetime.combine(body["from_reg_date"], datetime.min.time()))
    if body.get("thru_reg_date"):
        conds.append(Account.admit_at < datetime.combine(body["thru_reg_date"], datetime.min.time()) + day)
    if body.get("from_discharge_date"):
        conds.append(Account.discharge_at >= datetime.combine(body["from_discharge_date"], datetime.min.time()))
    if body.get("thru_discharge_date"):
        conds.append(Account.discharge_at < datetime.combine(body["thru_discharge_date"], datetime.min.time()) + day)
    return conds


def compile_criteria(db: Session, body: dict[str, Any]) -> dict[str, Any]:
    """Compile: saves the form and rebuilds the user's patient list from `accounts`."""
    if not body.get("from_reg_date") and not body.get("from_discharge_date"):
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY, "From Reg Date or From Discharge Date needs to be filled in"
        )
    sf = _patient_list(db, create=True)
    assert sf is not None
    for key in ("from_reg_date", "thru_reg_date", "from_discharge_date", "thru_discharge_date"):
        setattr(sf, key, body.get(key))
    files.set_facilities(db, sf, list(body.get("facilities", [])))
    rows: list[dict[str, Any]] = []
    for form_key, field_key in LIST_FIELDS.items():
        values = [str(v) for v in body.get(form_key, []) if str(v).strip()]
        if not values:
            continue
        op = "Not In List" if form_key == "locations" and body.get("location_mode") != "selected" else "In List"
        rows.append({"field_key": field_key, "operator": op, "values": values})
    lo, hi = body.get("from_total_charges"), body.get("thru_total_charges")
    if lo is not None or hi is not None:
        rows.append({
            "field_key": "total_charges", "operator": "In Range",
            "from_value": "" if lo is None else str(lo), "thru_value": "" if hi is None else str(hi), "thru_exact": True,
        })
    files.set_fields(db, sf, "data", rows)
    db.flush()
    files.compile_file(db, sf, extra=_date_conds(body))
    sf.last_accessed_at = sf.compile_completed_at
    db.commit()
    db.refresh(sf)
    return get_criteria(db)


def home(db: Session) -> dict[str, Any]:
    """Home tree: General / Daily / My Saved Worklists with last accessed and account counts."""
    user = current_user(db)
    start_of_day = datetime.combine(utcnow().date(), datetime.min.time())
    plist = _patient_list(db, create=False)
    last_sel = db.scalars(
        select(SelectionFile)
        .where(SelectionFile.kind == "selection", SelectionFile.compiled_by_id == user.id)
        .order_by(SelectionFile.compile_completed_at.desc())
        .limit(1)
    ).first()
    recent_at = db.scalar(select(func.max(Account.last_accessed_at)))
    recent_count = int(db.scalar(select(func.count()).where(Account.last_accessed_at.is_not(None))) or 0)
    today_count = int(db.scalar(select(func.count()).where(Account.last_accessed_at >= start_of_day)) or 0)

    def entry(key: str, label: str, at: datetime | None = None, count: int | None = None) -> dict[str, Any]:
        return {"key": key, "label": label, "last_accessed_at": at, "account_count": count}

    p_at = plist.compile_completed_at if plist else None
    p_count = plist.accessible_count if plist else None
    s_at = last_sel.compile_completed_at if last_sel else None
    s_count = last_sel.accessible_count if last_sel else None

    def today(at: datetime | None) -> bool:
        return at is not None and at >= start_of_day

    return {
        "groups": [
            {
                "name": "General Worklists",
                "lists": [
                    entry("manual-list", "Manual List"),
                    entry("patient-list", "Patient List Criteria", p_at, p_count),
                    entry("recently-accessed", "Recently Accessed", recent_at, recent_count if recent_at else None),
                    entry("saved-worklist", "Saved Worklist"),
                    entry("selection-file", "Selection File", s_at, s_count),
                    entry("check-errors-list", "Check Errors List"),
                ],
            },
            {
                "name": "Daily Worklists",
                "lists": [
                    entry("patient-list", "Patient List Criteria", *((p_at, p_count) if today(p_at) else (None, None))),
                    entry("manual-list", "Manual List"),
                    entry("recently-accessed", "Recently Accessed", *((recent_at, today_count) if today_count else (None, None))),
                    entry("saved-worklist", "Saved Worklist"),
                    entry("selection-file", "Selection File", *((s_at, s_count) if today(s_at) else (None, None))),
                ],
            },
            {"name": "My Saved Worklists", "lists": []},
        ]
    }


def _class_names(db: Session) -> dict[str, str]:
    rows = db.execute(
        select(DictionaryEntry.mnemonic, DictionaryEntry.name)
        .join(Dictionary, Dictionary.id == DictionaryEntry.dictionary_id)
        .where(Dictionary.slug == "patient-class")
    ).tuples()
    return dict(rows.all())


def _account_row(a: Account, p: Patient, classes: dict[str, str]) -> dict[str, Any]:
    return {
        "account_number": a.account_number,
        "name": f"{p.last_name},{p.first_name}",
        "reg_at": a.admit_at,
        "discharge_at": a.discharge_at,
        "location": a.location,
        "patient_class": classes.get(a.patient_class, a.patient_class),
        "abs_status": a.abs_status,
    }


def list_accounts(db: Session, key: str, file_number: int | None, cursor: str | None, limit: int) -> dict[str, Any]:
    """Accounts of one Home list, keyset-paged (member order, or most recently accessed first)."""
    classes = _class_names(db)
    if key == "recently-accessed":
        total = int(db.scalar(select(func.count()).where(Account.last_accessed_at.is_not(None))) or 0)
        stmt = (
            select(Account, Patient)
            .join(Patient, Patient.id == Account.patient_id)
            .where(Account.last_accessed_at.is_not(None))
            .order_by(Account.last_accessed_at.desc(), Account.id.desc())
            .limit(limit + 1)
        )
        after = decode_cursor(cursor, 2)
        if after is not None:
            at = datetime.fromisoformat(str(after[0]))
            stmt = stmt.where(
                (Account.last_accessed_at < at) | ((Account.last_accessed_at == at) & (Account.id < int(after[1])))
            )
        rows = list(db.execute(stmt).tuples())
        more = len(rows) > limit
        rows = rows[:limit]
        last = rows[-1][0] if rows else None
        last_at = last.last_accessed_at if last else None
        nxt = encode_cursor([last_at.isoformat(), last.id]) if more and last and last_at else None
        return {"title": LIST_TITLES[key], "total": total, "items": [_account_row(a, p, classes) for a, p in rows], "next_cursor": nxt}

    if key == "patient-list":
        sf = _patient_list(db, create=False)
    elif key == "selection-file" and file_number:
        sf = files.get_file(db, file_number)
    else:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"List {key} not found")
    if sf is None:
        return {"title": LIST_TITLES[key], "total": 0, "items": [], "next_cursor": None}
    stmt2 = (
        select(SelectionFileAccount.seq, Account, Patient)
        .join(Account, Account.id == SelectionFileAccount.account_id)
        .join(Patient, Patient.id == Account.patient_id)
        .where(SelectionFileAccount.selection_file_id == sf.id)
        .order_by(SelectionFileAccount.seq)
        .limit(limit + 1)
    )
    after2 = decode_cursor(cursor, 1)
    if after2 is not None:
        stmt2 = stmt2.where(SelectionFileAccount.seq > int(after2[0]))
    rows2 = list(db.execute(stmt2).tuples())
    more2 = len(rows2) > limit
    rows2 = rows2[:limit]
    return {
        "title": LIST_TITLES[key],
        "total": sf.accessible_count or 0,
        "items": [_account_row(a, p, classes) for _, a, p in rows2],
        "next_cursor": encode_cursor([rows2[-1][0]]) if more2 and rows2 else None,
    }
