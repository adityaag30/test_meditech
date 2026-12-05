"""Abstracting Statistical Desktop: account counts by ABS status group, computed from `accounts`
by registration date (one aggregate query per grid, bounded date range)."""

from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import InstrumentedAttribute, Session
from sqlalchemy.sql.elements import ColumnElement

from app.models import Account, Dictionary, DictionaryEntry, Facility, StatisticsCriteria
from app.services.dictionary_service import utcnow
from app.services.reference_service import current_user

UNFINALIZED = ("None", "In Process", "Ready")
FINAL = "Final"
STATUS_LABELS = {"unfinalized": "Unfinalized", "finalized": "Finalized", "other": "Other ABS Status"}
DIMENSION_LABELS = {
    "facility": "Facility",
    "patient_class": "Patient Class",
    "financial_class": "ABS Fin Class",
    "reg_type": "Reg Type",
    "location": "Primary Location",
    "abs_status": "ABS Status",
}
MAX_DAILY_DAYS = 92
MONTHS = ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")


def _status_cond(group: str) -> ColumnElement[bool]:
    if group == "unfinalized":
        return Account.abs_status.in_(UNFINALIZED)
    if group == "finalized":
        return Account.abs_status == FINAL
    return Account.abs_status.not_in((*UNFINALIZED, FINAL))


def _criteria_row(db: Session) -> StatisticsCriteria | None:
    user = current_user(db)
    return db.scalars(select(StatisticsCriteria).where(StatisticsCriteria.user_id == user.id)).first()


def effective_range(from_date: date, thru_date: date, period: str) -> tuple[date, date]:
    if thru_date < from_date:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Thru Date must not be before From Date")
    if period == "Monthly":
        y, m = thru_date.year, thru_date.month - 5
        while m < 1:
            y, m = y - 1, m + 12
        return date(y, m, 1), thru_date
    if period == "Yearly":
        return date(thru_date.year - 1, 1, 1), thru_date
    if (thru_date - from_date).days + 1 > MAX_DAILY_DAYS:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"A daily range can cover at most {MAX_DAILY_DAYS} days")
    return from_date, thru_date


def get_criteria(db: Session) -> dict[str, Any]:
    row = _criteria_row(db)
    if row is None:
        thru = utcnow().date() - timedelta(days=1)
        frm, period = thru - timedelta(days=35), "Daily"
    else:
        frm, thru, period = row.from_date, row.thru_date, row.period
    lo, hi = effective_range(frm, thru, period)
    return {"from_date": frm, "thru_date": thru, "period": period, "range_from": lo, "range_thru": hi}


def save_criteria(db: Session, body: dict[str, Any]) -> dict[str, Any]:
    effective_range(body["from_date"], body["thru_date"], body["period"])
    row = _criteria_row(db)
    now = utcnow()
    if row is None:
        row = StatisticsCriteria(user_id=current_user(db).id, created_at=now)
        db.add(row)
    row.from_date, row.thru_date, row.period, row.updated_at = body["from_date"], body["thru_date"], body["period"], now
    db.commit()
    return get_criteria(db)


def _bucket(period: str) -> ColumnElement[str]:
    if period == "Monthly":
        return func.strftime("%Y-%m", Account.admit_at)
    if period == "Yearly":
        return func.strftime("%Y", Account.admit_at)
    return func.date(Account.admit_at)


def _columns(lo: date, hi: date, period: str) -> list[dict[str, str]]:
    cols: list[dict[str, str]] = []
    if period == "Daily":
        d = lo
        while d <= hi:
            cols.append({"key": d.isoformat(), "label": d.strftime("%m/%d/%y")})
            d += timedelta(days=1)
    elif period == "Monthly":
        y, m = lo.year, lo.month
        while (y, m) <= (hi.year, hi.month):
            cols.append({"key": f"{y:04d}-{m:02d}", "label": f"{MONTHS[m - 1]} {y}"})
            y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    else:
        cols = [{"key": str(y), "label": str(y)} for y in range(lo.year, hi.year + 1)]
    return cols


def _dict_names(db: Session, slug: str, upper: bool = False) -> dict[str, str]:
    rows = db.execute(
        select(DictionaryEntry.mnemonic, DictionaryEntry.name)
        .join(Dictionary, Dictionary.id == DictionaryEntry.dictionary_id)
        .where(Dictionary.slug == slug)
    ).tuples()
    return {(name.upper() if upper else mnem): name for mnem, name in rows}


def _dimension(db: Session, dim: str) -> tuple[InstrumentedAttribute[str], dict[str, str]]:
    """SQL key of a dimension and its key → label names."""
    if dim == "facility":
        return Facility.mnemonic, dict(db.execute(select(Facility.mnemonic, Facility.name)).tuples().all())
    if dim == "patient_class":
        return Account.patient_class, _dict_names(db, "patient-class")
    if dim == "financial_class":
        return Account.financial_class, _dict_names(db, "abs-financial-class", upper=True)
    if dim == "reg_type":
        return Account.reg_type, _dict_names(db, "registration-type")
    if dim == "location":
        return Account.location, {}
    return Account.abs_status, {}


def _base(lo: date, hi: date, group: str) -> list[ColumnElement[bool]]:
    start = datetime.combine(lo, datetime.min.time())
    end = datetime.combine(hi, datetime.min.time()) + timedelta(days=1)
    return [_status_cond(group), Account.admit_at >= start, Account.admit_at < end]


def grid(db: Session, group: str, dim: str, period: str | None) -> dict[str, Any]:
    crit = get_criteria(db)
    period = period or crit["period"]
    lo, hi = effective_range(crit["from_date"], crit["thru_date"], period)
    cols = _columns(lo, hi, period)
    index = {c["key"]: i for i, c in enumerate(cols)}
    key_col, names = _dimension(db, dim)
    bucket = _bucket(period)
    stmt = select(key_col, bucket, func.count()).where(*_base(lo, hi, group)).group_by(key_col, bucket)
    if dim == "facility":
        stmt = stmt.join(Facility, Facility.id == Account.facility_id)
    counts: dict[str, list[int]] = {}
    for key, b, n in db.execute(stmt).tuples():
        if b in index:
            counts.setdefault(str(key), [0] * len(cols))[index[b]] += int(n)
    rows: list[dict[str, Any]] = [
        {"key": k, "label": names.get(k, k), "counts": v, "total": sum(v)}
        for k, v in counts.items()
    ]
    rows.sort(key=lambda r: str(r["label"]).upper())
    totals = [sum(r["counts"][i] for r in rows) for i in range(len(cols))]
    return {
        "status": group, "dimension": dim, "period": period, "range_from": lo, "range_thru": hi,
        "columns": cols, "rows": rows, "totals": totals, "grand_total": sum(totals),
    }


def breakdown(
    db: Session, group: str, dim: str, period: str | None, group_key: str | None, bucket: str | None, by: str
) -> dict[str, Any]:
    """Counts of one grid cell / row / total by a second dimension."""
    crit = get_criteria(db)
    period = period or crit["period"]
    lo, hi = effective_range(crit["from_date"], crit["thru_date"], period)
    conds = _base(lo, hi, group)
    row_col, row_names = _dimension(db, dim)
    by_col, by_names = _dimension(db, by)
    stmt = select(by_col, func.count())
    if dim == "facility" or by == "facility":
        stmt = stmt.join(Facility, Facility.id == Account.facility_id)
    if group_key is not None:
        conds.append(row_col == group_key)
    col_label = ""
    if bucket:
        cols = {c["key"]: c["label"] for c in _columns(lo, hi, period)}
        if bucket not in cols:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Column {bucket} is outside the range")
        conds.append(_bucket(period) == bucket)
        col_label = cols[bucket]
    rows: list[dict[str, Any]] = [
        {"key": str(k), "label": by_names.get(str(k), str(k)), "count": int(n)}
        for k, n in db.execute(stmt.where(*conds).group_by(by_col)).tuples()
    ]
    rows.sort(key=lambda r: str(r["label"]).upper())
    group_label = row_names.get(group_key, group_key) if group_key is not None else "Total"
    title = f"{group_label} {STATUS_LABELS[group]} {DIMENSION_LABELS[by]} Count"
    if col_label:
        title += f"  For {col_label}"
    return {"title": title, "group_label": group_label, "rows": rows, "total": sum(int(r["count"]) for r in rows)}
