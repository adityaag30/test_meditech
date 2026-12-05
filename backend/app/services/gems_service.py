"""General Equivalency Mappings: versions with GEMs files, source-code lookup, a code's mappings
and the GEMs report request."""

from __future__ import annotations

from typing import Any, Literal

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import GemMapping, ReportRun
from app.services.grouper_codes import entries_by_code
from app.services.grouper_routines_service import create_report_run
from app.services.keyset import normalize
from app.services.reference_service import (
    GrouperVersion,
    grouper_version_by_id,
    grouper_version_by_mnemonic,
    grouper_versions,
)

FileType = Literal["dx_9_10", "dx_10_9", "pcs_9_10", "pcs_10_9"]
CODES_PAGE_MAX = 50


def _icd10_slug(file_type: str) -> str:
    return "icd-diagnosis" if file_type.startswith("dx") else "icd-procedure"


def _source_is_icd9(file_type: str) -> bool:
    return file_type.endswith("_9_10")


def versions(db: Session, file_type: str) -> list[tuple[GrouperVersion, GrouperVersion]]:
    """(from, to) version pairs that have a GEMs file of this type (bounded: one per grouper update)."""
    by_id = {v.id: v for v in grouper_versions(db)}
    stmt = (
        select(GemMapping.from_version_id, GemMapping.to_version_id)
        .where(GemMapping.file_type == file_type)
        .group_by(GemMapping.from_version_id, GemMapping.to_version_id)
    )
    pairs = [(by_id[f], by_id[t]) for f, t in db.execute(stmt).all() if f in by_id and t in by_id]
    return sorted(pairs, key=lambda p: p[0].effective_date, reverse=True)


def _pair(db: Session, file_type: str, from_version: str) -> tuple[GrouperVersion, GrouperVersion]:
    gv = grouper_version_by_mnemonic(db, from_version)
    to_id = db.scalar(
        select(GemMapping.to_version_id).where(GemMapping.file_type == file_type, GemMapping.from_version_id == gv.id).limit(1)
    )
    if to_id is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"No GEMs file for version {from_version}")
    to = grouper_version_by_id(db, to_id)
    if to is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"No GEMs file for version {from_version}")
    return gv, to


def _icd10_names(db: Session, file_type: str, version: str, codes: list[str]) -> dict[str, str]:
    return {k: e.name for k, e in entries_by_code(db, _icd10_slug(file_type), version, codes).items()}


def source_codes(
    db: Session, file_type: str, from_version: str, search: str, cursor: str | None, limit: int
) -> tuple[list[dict[str, str]], str | None]:
    """Distinct source codes of a GEMs file, keyset-paged by code."""
    gv, _to = _pair(db, file_type, from_version)
    stmt = (
        select(GemMapping.source_code, func.min(GemMapping.icd9_name))
        .where(GemMapping.file_type == file_type, GemMapping.from_version_id == gv.id)
        .group_by(GemMapping.source_code)
        .order_by(GemMapping.source_code)
        .limit(limit + 1)
    )
    if search:
        stmt = stmt.where(GemMapping.source_code >= normalize(search))
    if cursor:
        stmt = stmt.where(GemMapping.source_code > cursor)
    rows = list(db.execute(stmt).all())
    more = len(rows) > limit
    rows = rows[:limit]
    if _source_is_icd9(file_type):
        items = [{"code": code, "name": name} for code, name in rows]
    else:
        names = _icd10_names(db, file_type, gv.mnemonic, [code for code, _ in rows])
        items = [{"code": code, "name": names.get(normalize(code), "")} for code, _ in rows]
    return items, (rows[-1][0] if more and rows else None)


def mappings(db: Session, file_type: str, from_version: str, code: str) -> dict[str, Any]:
    gv, to = _pair(db, file_type, from_version)
    rows = list(
        db.scalars(
            select(GemMapping)
            .where(GemMapping.file_type == file_type, GemMapping.from_version_id == gv.id, GemMapping.source_code == normalize(code))
            .order_by(GemMapping.scenario, GemMapping.choice_list, GemMapping.target_code)
        )
    )
    if not rows:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"{code} has no mapping in this GEMs file")
    icd9_source = _source_is_icd9(file_type)
    if icd9_source:
        source_name = rows[0].icd9_name
        names = _icd10_names(db, file_type, to.mnemonic, [r.target_code for r in rows])
    else:
        source_name = _icd10_names(db, file_type, gv.mnemonic, [rows[0].source_code]).get(rows[0].source_code, "")
        names = {}
    targets = [
        {
            "target_code": r.target_code,
            "target_name": (names.get(r.target_code, "") if icd9_source else r.icd9_name),
            "approximate": r.approximate,
            "no_map": r.no_map,
            "combination": r.combination,
            "scenario": r.scenario,
            "choice_list": r.choice_list,
            "override": r.override,
        }
        for r in rows
    ]
    return {
        "file_type": file_type,
        "from_version": gv.mnemonic,
        "to_version": to.mnemonic,
        "source_code": rows[0].source_code,
        "source_name": source_name,
        "targets": targets,
    }


def request_report(db: Session, criteria: dict[str, Any], destination: str, copies: int) -> ReportRun:
    _gv, to = _pair(db, criteria["file_type"], criteria["from_version"])
    if criteria["include"] == "range":
        low, high = criteria.get("from_mnemonic") or "", criteria.get("thru_mnemonic") or ""
        if not low or not high:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "From Mnemonic and Thru Mnemonic are required")
        if normalize(high) < normalize(low):
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Cannot be less than From Mnemonic.")
    if criteria["include"] == "selected" and not criteria.get("codes"):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Select at least one code")
    return create_report_run(db, "gems", {**criteria, "to_version": to.mnemonic}, destination, copies)
