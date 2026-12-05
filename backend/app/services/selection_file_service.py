"""Selection files: File Number lookup, load, save + compile, and compiled account lists."""

from __future__ import annotations

from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import Select, and_, delete, func, insert, literal, select
from sqlalchemy.orm import Session
from sqlalchemy.sql.elements import ColumnElement

from app.models import (
    Account,
    Facility,
    SelectionFile,
    SelectionFileAccount,
    SelectionFileFacility,
    SelectionFileField,
)
from app.services import selection_criteria as crit
from app.services.dictionary_service import utcnow
from app.services.keyset import decode_cursor, encode_cursor
from app.services.reference_service import current_user

# Hard cap of accounts kept by one compile (the counts still report every match).
MAX_COMPILED = 10_000
# Web sessions have no terminal device to report to.
NO_DEVICE = "No Response"


def _row_out(r: SelectionFileField) -> dict[str, Any]:
    f = crit.field(r.field_key)
    return {
        "field_key": r.field_key,
        "label": f.label,
        "indexed": f.indexed,
        "type": "Account" if r.section == "sort" else "",
        "operator": r.operator,
        "from_value": r.from_value,
        "thru_value": r.thru_value,
        "thru_exact": r.thru_exact,
        "values": list(r.values or []),
    }


def detail(sf: SelectionFile) -> dict[str, Any]:
    if sf.file_number is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Selection file not found")
    rows = sorted(sf.fields, key=lambda r: (r.section, r.seq))
    return {
        "file_number": sf.file_number,
        "title": sf.title,
        "compile_type": sf.compile_type,
        "compile_status": sf.compile_status,
        "user": sf.compiled_by.mnemonic if sf.compiled_by else None,
        "device": sf.compile_device,
        "compile_started_at": sf.compile_started_at,
        "compile_completed_at": sf.compile_completed_at,
        "total_count": sf.total_count,
        "accessible_count": sf.accessible_count,
        "limit_type": sf.limit_type,
        "limit_within": sf.limit_within,
        "limit_count": sf.limit_count,
        "copy_from_file_number": sf.copy_from_file_number,
        "facilities": [
            {"mnemonic": f.facility.mnemonic, "name": f.facility.name, "count": f.compiled_count} for f in sf.facilities
        ],
        "sort_fields": [_row_out(r) for r in rows if r.section == "sort"],
        "data_fields": [_row_out(r) for r in rows if r.section == "data"],
    }


def get_file(db: Session, file_number: int) -> SelectionFile:
    sf = db.scalars(select(SelectionFile).where(SelectionFile.file_number == file_number)).first()
    if sf is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Selection file {file_number} not found")
    return sf


def list_files(db: Session, cursor: str | None, limit: int) -> tuple[list[dict[str, Any]], str | None]:
    """File Number lookup: files, highest number first, keyset-paged on the number."""
    stmt = (
        select(SelectionFile)
        .where(SelectionFile.file_number.is_not(None))
        .order_by(SelectionFile.file_number.desc())
        .limit(limit + 1)
    )
    after = decode_cursor(cursor, 1)
    if after is not None:
        stmt = stmt.where(SelectionFile.file_number < int(after[0]))
    rows = list(db.scalars(stmt))
    more = len(rows) > limit
    rows = rows[:limit]
    items = [
        {
            "file_number": r.file_number,
            "title": r.title,
            "compile_status": r.compile_status,
            "accessible_count": r.accessible_count,
            "compile_completed_at": r.compile_completed_at,
        }
        for r in rows
    ]
    return items, encode_cursor([rows[-1].file_number]) if more and rows else None


def set_facilities(db: Session, sf: SelectionFile, mnemonics: list[str]) -> None:
    facs = {f.mnemonic: f for f in db.scalars(select(Facility).where(Facility.mnemonic.in_(mnemonics)))} if mnemonics else {}
    unknown = [m for m in mnemonics if m not in facs]
    if unknown:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Unknown facility {unknown[0]}")
    sf.facilities.clear()
    db.flush()
    for i, m in enumerate(dict.fromkeys(mnemonics)):
        sf.facilities.append(SelectionFileFacility(facility_id=facs[m].id, position=i))


def set_fields(db: Session, sf: SelectionFile, section: str, rows: list[dict[str, Any]]) -> None:
    for old in [r for r in sf.fields if r.section == section]:
        sf.fields.remove(old)
    db.flush()
    for i, r in enumerate(rows, start=1):
        crit.field(str(r["field_key"]))
        sf.fields.append(
            SelectionFileField(
                section=section,
                seq=i,
                field_key=r["field_key"],
                operator=r.get("operator", ""),
                from_value=r.get("from_value", ""),
                thru_value=r.get("thru_value", ""),
                thru_exact=bool(r.get("thru_exact", False)),
                values=list(r.get("values", [])),
            )
        )


def save_and_compile(db: Session, body: dict[str, Any]) -> SelectionFile:
    """Saves the definition (a new file when `file_number` is null) and compiles it, in one transaction."""
    if body["limit_type"] and (not body["limit_within"] or not body["limit_count"]):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Limit Within and Limit to X Accounts need to be filled in")
    user = current_user(db)
    now = utcnow()
    if body.get("file_number"):
        sf = get_file(db, int(body["file_number"]))
    else:
        top = db.scalar(select(func.max(SelectionFile.file_number))) or 0
        sf = SelectionFile(kind="selection", file_number=top + 1, created_by_id=user.id, created_at=now, updated_at=now)
        db.add(sf)
    for key in ("title", "compile_type", "limit_type", "limit_within", "limit_count", "copy_from_file_number"):
        setattr(sf, key, body.get(key))
    if not sf.limit_type:
        sf.limit_within, sf.limit_count = "", None
    set_facilities(db, sf, list(body["facilities"]))
    set_fields(db, sf, "sort", list(body["sort_fields"]))
    set_fields(db, sf, "data", list(body["data_fields"]))
    db.flush()
    compile_file(db, sf, extra=[])
    db.commit()
    db.refresh(sf)
    return sf


def _order(sf: SelectionFile) -> list[crit.Expr]:
    keys = [r.field_key for r in sorted(sf.fields, key=lambda r: r.seq) if r.section == "sort"]
    return [crit.sort_column(k) for k in keys] + [Account.id]


def compile_file(db: Session, sf: SelectionFile, extra: list[ColumnElement[bool]]) -> None:
    """Runs the criteria over `accounts` and stores the matches (in sort order) as the file's accounts."""
    user = current_user(db)
    sf.compile_started_at = utcnow()
    conds: list[ColumnElement[bool]] = list(extra)
    fac_ids = [f.facility_id for f in sf.facilities]
    if fac_ids:
        conds.append(Account.facility_id.in_(fac_ids))
    for r in sf.fields:
        conds.append(crit.condition(r.field_key, r.operator, r.from_value, r.thru_value, r.thru_exact, list(r.values or [])))
    where = and_(*conds) if conds else literal(True)
    total = int(db.scalar(select(func.count()).select_from(Account).where(where)) or 0)

    ranked = select(Account.id.label("aid"), func.row_number().over(order_by=_order(sf)).label("rn")).where(where).subquery()
    keep: Select[Any] = select(literal(sf.id), ranked.c.aid, ranked.c.rn).order_by(ranked.c.rn)
    if sf.limit_type == crit.SAMPLING and sf.limit_count:
        step = max(1, total // sf.limit_count)
        keep = keep.where((ranked.c.rn - 1) % step == 0).limit(sf.limit_count)
    else:
        keep = keep.limit(MAX_COMPILED)

    db.execute(delete(SelectionFileAccount).where(SelectionFileAccount.selection_file_id == sf.id))
    db.execute(insert(SelectionFileAccount).from_select(["selection_file_id", "account_id", "seq"], keep))
    counts: dict[int, int] = {
        fid: int(n)
        for fid, n in db.execute(
            select(Account.facility_id, func.count())
            .join(SelectionFileAccount, SelectionFileAccount.account_id == Account.id)
            .where(SelectionFileAccount.selection_file_id == sf.id)
            .group_by(Account.facility_id)
        ).tuples()
    }
    for f in sf.facilities:
        f.compiled_count = int(counts.get(f.facility_id, 0))
    sf.total_count = total
    sf.accessible_count = int(sum(counts.values()))
    sf.compile_status = "Compiled"
    sf.compiled_by_id = user.id
    sf.compile_device = NO_DEVICE
    sf.compile_completed_at = utcnow()
    sf.updated_at = sf.compile_completed_at
