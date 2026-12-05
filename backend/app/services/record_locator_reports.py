"""Record Locator reports: Signed Out Records and Record Locator Productivity (runs + printed rows).

Runs are kept in `report_runs` (the shared report-run table) under the report keys
`rl-signed-out` / `rl-productivity`; printed rows are read live from the record locator tables.
"""

from __future__ import annotations

from datetime import date, datetime, time, timedelta
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import and_, func, literal, or_, select
from sqlalchemy.orm import Session, aliased, joinedload

from app.models import DictionaryEntry, Patient, ReportRun, StaffUser
from app.models.record_locator import RecordPortion, RecordRequest, RecordSignout
from app.schemas.record_locator import (
    ProductivityReportCriteria,
    ReportLine,
    ReportLinePage,
    ReportRunOut,
    SignedOutReportCriteria,
)
from app.services.grouper_routines_service import create_report_run
from app.services.keyset import decode_cursor, encode_cursor
from app.services.record_locator_service import SITE, patient_name, portion_label, required

REPORT_KEYS = {"signed-out": "rl-signed-out", "productivity": "rl-productivity"}
_KINDS = {v: k for k, v in REPORT_KEYS.items()}
SORT_TITLES = {
    "location_user": "Location/User",
    "name": "Name",
    "terminal_digit": "Terminal Digit",
    "emr_number": "EMR Number",
}
SIGNED_OUT_COLUMNS = ["Med Rec Num", "Name", "Portion", "Date Out", "Days Out", "Comment"]
PRODUCTIVITY_COLUMNS = ["User", "Signed Out", "Returned", "Requests Entered", "Requests Cancelled", "Total"]


def _short(d: date) -> str:
    return d.strftime("%m/%d/%y")


def _destination(destination: str) -> None:
    if destination != "Preview":
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Print destination {destination} is unavailable")


def run_signed_out(db: Session, body: SignedOutReportCriteria) -> ReportRun:
    missing = []
    if body.signed_out_on_before is None:
        missing.append("Signed Out On/Before on Report")
    if body.page_break is None:
        missing.append("Page Break for New Location/User on Report")
    required(missing)
    _destination(body.destination)
    criteria = body.model_dump(mode="json", exclude={"destination", "copies"})
    return create_report_run(db, REPORT_KEYS["signed-out"], criteria, body.destination, body.copies)


def run_productivity(db: Session, body: ProductivityReportCriteria) -> ReportRun:
    missing = [f"{label} on Report" for label, v in (("From Date", body.from_date), ("Thru Date", body.thru_date)) if v is None]
    required(missing)
    assert body.from_date and body.thru_date
    if body.thru_date < body.from_date:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Thru Date must be on or after From Date")
    _destination(body.destination)
    criteria = body.model_dump(mode="json", exclude={"destination", "copies"})
    return create_report_run(db, REPORT_KEYS["productivity"], criteria, body.destination, body.copies)


def _run(db: Session, run_id: int) -> ReportRun:
    run = db.get(ReportRun, run_id)
    if run is None or run.report not in _KINDS:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Report run not found")
    return run


def run_out(db: Session, run_id: int) -> ReportRunOut:
    run = _run(db, run_id)
    user = db.get(StaffUser, run.user_id)
    c = run.criteria
    kind = _KINDS[run.report]
    if kind == "signed-out":
        title = f"Signed Out Records by {SORT_TITLES.get(c.get('sort_by', ''), 'Location/User')}"
        subtitle = f"Signed Out On/Before {_short(date.fromisoformat(c['signed_out_on_before']))}"
        columns, page_break = SIGNED_OUT_COLUMNS, bool(c.get("page_break"))
    else:
        title = "Record Locator Productivity"
        subtitle = f"From {_short(date.fromisoformat(c['from_date']))} Thru {_short(date.fromisoformat(c['thru_date']))}"
        columns, page_break = PRODUCTIVITY_COLUMNS, False
    return ReportRunOut(
        id=run.id, report=kind,
        site=SITE, title=title, subtitle=subtitle, run_at=run.run_at,
        run_by=user.name if user else "", page_break=page_break, columns=columns,
    )


def run_lines(db: Session, run_id: int, cursor: str | None, limit: int) -> ReportLinePage:
    run = _run(db, run_id)
    if _KINDS[run.report] == "signed-out":
        return _signed_out_lines(db, run, cursor, limit)
    return ReportLinePage(items=_productivity_lines(db, run.criteria), next_cursor=None)


def _signed_out_lines(db: Session, run: ReportRun, cursor: str | None, limit: int) -> ReportLinePage:
    """Open sign-outs dated on/before the cut-off; keyset over (group, sort key, id)."""
    c: dict[str, Any] = run.criteria
    cutoff = date.fromisoformat(c["signed_out_on_before"])
    loc = aliased(DictionaryEntry)
    who = aliased(StaffUser)
    group_col = func.coalesce(loc.name, who.name, "")
    sort_by = c.get("sort_by", "location_user")
    key_col: Any = {
        "name": Patient.name_key,
        "terminal_digit": func.substr(Patient.mrn, -2) + Patient.mrn,
        "emr_number": Patient.emr_num,
    }.get(sort_by, Patient.name_key)
    first_col: Any = group_col if sort_by == "location_user" else literal("")
    stmt = (
        select(RecordSignout, first_col, key_col)
        .join(Patient, Patient.id == RecordSignout.patient_id)
        .outerjoin(loc, loc.id == RecordSignout.location_id)
        .outerjoin(who, who.id == RecordSignout.user_id)
        .options(joinedload(RecordSignout.portion).joinedload(RecordPortion.account), joinedload(RecordSignout.patient))
        .where(RecordSignout.returned_at.is_(None), RecordSignout.date_out <= cutoff)
    )
    conds = []
    if c.get("location_ids"):
        conds.append(RecordSignout.location_id.in_(c["location_ids"]))
    if c.get("user_ids"):
        conds.append(RecordSignout.user_id.in_(c["user_ids"]))
    if conds:
        stmt = stmt.where(or_(*conds))
    after = decode_cursor(cursor, 3)
    if after:
        stmt = stmt.where(
            or_(
                first_col > after[0],
                and_(first_col == after[0], or_(key_col > after[1], and_(key_col == after[1], RecordSignout.id > after[2]))),
            )
        )
    rows = db.execute(stmt.order_by(first_col, key_col, RecordSignout.id).limit(limit + 1)).unique().all()
    more = len(rows) > limit
    rows = rows[:limit]
    items = []
    for s, group, _key in rows:
        days = (cutoff - s.date_out).days
        items.append(
            ReportLine(
                group=group or "",
                cells=[s.patient.mrn, patient_name(s.patient), portion_label(s.portion), _short(s.date_out), str(days), s.comment],
            )
        )
    last = rows[-1] if more and rows else None
    return ReportLinePage(items=items, next_cursor=encode_cursor([last[1], last[2], last[0].id]) if last else None)


def _productivity_lines(db: Session, c: dict[str, Any]) -> list[ReportLine]:
    """One line per user: grouped counts over the date range (bounded by the staff catalog)."""
    start = datetime.combine(date.fromisoformat(c["from_date"]), time.min)
    end = datetime.combine(date.fromisoformat(c["thru_date"]) + timedelta(days=1), time.min)
    users: list[int] = list(c.get("user_ids") or [])

    def counts(col: Any, when: Any, *extra: Any) -> dict[int, int]:
        stmt = select(col, func.count()).where(col.is_not(None), when >= start, when < end, *extra)
        if users:
            stmt = stmt.where(col.in_(users))
        return {uid: n for uid, n in db.execute(stmt.group_by(col)).all()}

    out = counts(RecordSignout.signed_out_by_id, RecordSignout.signed_out_at)
    back = counts(RecordSignout.returned_by_id, RecordSignout.returned_at)
    entered = counts(RecordRequest.requested_by_id, RecordRequest.requested_at)
    cancelled = counts(RecordRequest.closed_by_id, RecordRequest.closed_at, RecordRequest.status == "Cancelled")
    ids = set(users) | set(out) | set(back) | set(entered) | set(cancelled)
    staff = db.scalars(select(StaffUser).where(StaffUser.id.in_(ids)).order_by(StaffUser.name)).all()
    lines = []
    for u in staff:
        nums = [out.get(u.id, 0), back.get(u.id, 0), entered.get(u.id, 0), cancelled.get(u.id, 0)]
        lines.append(ReportLine(group="", cells=[u.name, *[str(n) for n in nums], str(sum(nums))]))
    return lines
