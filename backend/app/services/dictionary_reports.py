"""Dictionary reports: criteria validation, report runs, keyset-paged report rows."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import Select, false, literal, select, tuple_
from sqlalchemy.orm import Session, selectinload

from app.models import (
    Dictionary,
    DictionaryEntry,
    DictionaryEntryFacility,
    DictionaryEntryHistory,
    DictionaryReportRun,
    Facility,
    StaffUser,
)
from app.schemas.dictionary import ReportCriteria, ReportRunCreate
from app.services.dictionary_dated import DATED, QUALIFIED, restrict_rows
from app.services.dictionary_service import resolve_version, utcnow
from app.services.keyset import decode_cursor, encode_cursor, normalize
from app.services.reference_service import current_user

# Site name printed on every MEDITECH report header (environment configuration).
REPORT_SITE = "EFS TEST"


def _selection_errors(label: str, include: str, items: list[str], start: str | None, end: str | None) -> list[str]:
    """Required fields of one Include = Selected / Range list that are empty."""
    if include == "selected":
        return [label] if not any(i.strip() for i in items) else []
    if include != "range":
        return []
    return [name for name, value in (("From Mnemonic", start), ("Thru Mnemonic", end)) if not (value or "").strip()]


def validate_criteria(criteria: ReportCriteria, key_label: str, slug: str = "") -> None:
    """422 listing the required fields that are empty (same wording as the Error dialog)."""
    missing: list[str] = []
    if slug in QUALIFIED and not (criteria.qualifier or "").strip():
        missing.append("Grouper Name")
    if slug in DATED:
        missing += [
            name
            for name, value in (("Effective Date From", criteria.effective_from), ("Effective Date Thru", criteria.effective_thru))
            if value is None
        ]
    missing += _selection_errors(
        key_label, criteria.include, criteria.entries, criteria.from_mnemonic, criteria.thru_mnemonic
    )
    for key, flt in criteria.list_filters.items():
        missing += [
            f"{name} ({key})" if name != key else name
            for name in _selection_errors(key, flt.include, flt.items, flt.from_mnemonic, flt.thru_mnemonic)
        ]
    if criteria.audit and criteria.audit.thru_at < criteria.audit.from_at:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Thru Date/Time must be on or after From Date/Time")
    if missing:
        message = "A field needs to be filled in." if len(missing) == 1 else f"{len(missing)} fields need to be filled in."
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, {"message": message, "fields": missing})


def create_run(db: Session, dictionary: Dictionary, body: ReportRunCreate) -> DictionaryReportRun:
    validate_criteria(body.criteria, dictionary.key_label, dictionary.slug)
    if body.destination != "Preview":
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Print destination {body.destination} is unavailable")
    version = resolve_version(db, dictionary, body.version)
    run = DictionaryReportRun(
        dictionary_id=dictionary.id,
        version=version,
        criteria=body.criteria.model_dump(mode="json"),
        report_format=body.report_format,
        destination=body.destination,
        copies=body.copies,
        run_by_id=current_user(db).id,
        run_at=utcnow(),
    )
    try:
        db.add(run)
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(run)
    return run


def get_run(db: Session, dictionary: Dictionary, run_id: int) -> DictionaryReportRun:
    run = db.get(DictionaryReportRun, run_id)
    if run is None or run.dictionary_id != dictionary.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Report {run_id} not found")
    return run


def run_out(db: Session, dictionary: Dictionary, run: DictionaryReportRun) -> dict[str, Any]:
    user = db.get(StaffUser, run.run_by_id)
    return {
        "id": run.id,
        "dictionary": dictionary.slug,
        "title": f"{dictionary.title} ({'Audit' if run.criteria.get('audit') else run.report_format})",
        "site": REPORT_SITE,
        "version": run.version or None,
        "report_format": run.report_format,
        "destination": run.destination,
        "copies": run.copies,
        "criteria": run.criteria,
        "run_at": run.run_at,
        "run_by": user.name.replace(",", " ") if user else "",
    }


def _attr_match(value: Any, wanted: str) -> bool:
    """`all` matches anything; `yes` / `no` test a boolean; any other value must be equal."""
    if wanted == "all":
        return True
    if wanted in ("yes", "no"):
        return bool(value) == (wanted == "yes")
    return str(value or "") == wanted


def _in_selection(mnemonics: list[str], include: str, items: list[str], start: str | None, end: str | None) -> bool:
    if include == "all":
        return True
    keys = [normalize(m) for m in mnemonics]
    if include == "selected":
        wanted = {normalize(i) for i in items}
        return any(k in wanted for k in keys)
    lo, hi = normalize(start or ""), normalize(end or "")
    return any(lo <= k <= hi for k in keys)


def report_rows(
    db: Session, dictionary: Dictionary, run: DictionaryReportRun, cursor: str | None, limit: int
) -> tuple[list[dict[str, Any]], str | None]:
    """Entries matching the run's criteria, in mnemonic order, one keyset page at a time.

    Indexed predicates (dictionary, version, active, mnemonic set / range) are pushed into
    SQL; attribute filters are applied to the fetched page, which is refilled until full.
    """
    criteria = ReportCriteria.model_validate(run.criteria)
    base: Select[tuple[DictionaryEntry]] = select(DictionaryEntry).where(
        DictionaryEntry.dictionary_id == dictionary.id, DictionaryEntry.version == run.version
    )
    if criteria.active != "all":
        base = base.where(DictionaryEntry.active.is_(criteria.active == "yes"))
    if criteria.include == "selected":
        base = base.where(DictionaryEntry.search_mnemonic.in_([normalize(m) for m in criteria.entries]))
    elif criteria.include == "range":
        base = base.where(
            DictionaryEntry.search_mnemonic >= normalize(criteria.from_mnemonic or ""),
            DictionaryEntry.search_mnemonic <= normalize(criteria.thru_mnemonic or ""),
        )
    if criteria.facilities:
        fac = (
            select(DictionaryEntryFacility.entry_id)
            .join(Facility, Facility.id == DictionaryEntryFacility.facility_id)
            .where(Facility.mnemonic.in_(criteria.facilities))
        )
        base = base.where(DictionaryEntry.id.in_(fac))
    if criteria.audit:
        base = base.where(DictionaryEntry.id.in_(_audited_entries(criteria)))
    detail = run.report_format == "Detail" and dictionary.has_facilities
    if detail:
        base = base.options(selectinload(DictionaryEntry.facilities).selectinload(DictionaryEntryFacility.facility))

    # Keyset on (sort_mnemonic, id) so numeric keys print in numeric order (ix_dictionary_entries_sort_key).
    after = decode_cursor(cursor, 2)
    last: tuple[str, int] | None = (str(after[0]), int(after[1])) if after else None
    out: list[dict[str, Any]] = []
    exhausted = False
    # Bounded refill loop: at most 10 batches per page.
    for _ in range(10):
        stmt = base
        if last is not None:
            stmt = stmt.where(tuple_(DictionaryEntry.sort_mnemonic, DictionaryEntry.id) > tuple_(literal(last[0]), literal(last[1])))
        batch = list(db.scalars(stmt.order_by(DictionaryEntry.sort_mnemonic, DictionaryEntry.id).limit(limit * 2)))
        for entry in batch:
            last = (entry.sort_mnemonic, entry.id)
            if not _matches(entry, criteria, dictionary.slug):
                continue
            row = _row(entry, detail, dictionary.slug, criteria)
            if row is None:
                continue
            out.append(row)
            if len(out) == limit:
                break
        if len(out) == limit or len(batch) < limit * 2:
            exhausted = len(batch) < limit * 2 and len(out) < limit
            break
    if exhausted or last is None:
        return out, None
    return out, encode_cursor([last[0], last[1]])


def _utc_naive(value: datetime) -> datetime:
    return value.astimezone(UTC).replace(tzinfo=None) if value.tzinfo else value


def _audited_entries(criteria: ReportCriteria) -> Select[tuple[int]]:
    """Entries with a dictionary transaction in the audit window (ix_dictionary_entry_history_entry_when).

    Schedule runs are not logged as dictionary transactions, so Run alone matches nothing.
    """
    audit = criteria.audit
    stmt = select(DictionaryEntryHistory.entry_id)
    if audit is None or not audit.actions:
        return stmt.where(false())
    return stmt.where(
        DictionaryEntryHistory.occurred_at >= _utc_naive(audit.from_at),
        DictionaryEntryHistory.occurred_at <= _utc_naive(audit.thru_at),
    )


def _matches(entry: DictionaryEntry, criteria: ReportCriteria, slug: str) -> bool:
    attrs = entry.attributes or {}
    qualifier_attr = QUALIFIED.get(slug)
    if qualifier_attr and normalize(str(attrs.get(qualifier_attr) or "")) != normalize(criteria.qualifier or ""):
        return False
    def attr(key: str) -> Any:
        return entry.category if key == "category" else attrs.get(key)

    if not all(_attr_match(attr(k), v) for k, v in criteria.attribute_filters.items()):
        return False
    for key, flt in criteria.list_filters.items():
        # Rows of a dated list are matched on their first cell (the ABS financial class).
        values = [v[0] if isinstance(v, list) and v else v for v in attrs.get(key) or []]
        if flt.include != "all" and not _in_selection(values, flt.include, flt.items, flt.from_mnemonic, flt.thru_mnemonic):
            return False
    return True


def _row(entry: DictionaryEntry, detail: bool, slug: str, criteria: ReportCriteria) -> dict[str, Any] | None:
    attributes = entry.attributes or {}
    if slug in DATED:
        flt = criteria.list_filters.get(DATED[slug].attribute)

        def class_ok(value: str) -> bool:
            if flt is None or flt.include == "all":
                return True
            return _in_selection([value], flt.include, flt.items, flt.from_mnemonic, flt.thru_mnemonic)

        restricted = restrict_rows(slug, attributes, criteria.effective_from, criteria.effective_thru, class_ok)
        if restricted is None:
            return None
        attributes = restricted
    return {
        "mnemonic": entry.mnemonic,
        "name": entry.name,
        "active": entry.active,
        "source": entry.source,
        "attributes": {**attributes, "category": entry.category} if entry.category else attributes,
        "facilities": [f.facility.name for f in entry.facilities] if detail else [],
    }
