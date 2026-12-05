"""General Equivalency Mappings (GEMs)."""

from __future__ import annotations

from fastapi import APIRouter, Query, status
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.gems import (
    GemCodeOut,
    GemCodePage,
    GemFileType,
    GemMappingOut,
    GemReportCreate,
    GemVersionOut,
    GemVersionPage,
)
from app.schemas.grouper_routines import ReportRunOut
from app.services import gems_service as svc

router = APIRouter(prefix="/gems", tags=["GEMs"])

_NOT_FOUND = {
    "description": "Version without a GEMs file of this type, or a code without mappings.",
    "content": {"application/json": {"example": {"detail": "No GEMs file for version 41"}}},
}
_INVALID = {
    "description": "Range or selection missing, or Thru Mnemonic before From Mnemonic.",
    "content": {"application/json": {"example": {"detail": "Cannot be less than From Mnemonic."}}},
}

FileTypeQuery = Query(
    description="Select File Type: `dx_9_10` (ICD-9 to ICD-10 Diagnosis), `dx_10_9`, `pcs_9_10` or `pcs_10_9` (procedures)."
)


@router.get(
    "/versions",
    response_model=GemVersionPage,
    summary="GEMs Grouper Versions",
    description=(
        "Grouper versions that have a GEMs file of the selected type, with the version each file maps "
        "into. Bounded (one file per grouper update), so `next_cursor` is always null; an empty list "
        "is the lookup's *No matches found*."
    ),
    response_description="Versions with a GEMs file.",
)
def list_versions(file_type: GemFileType = FileTypeQuery, db: Session = DbSession) -> GemVersionPage:
    items = [
        GemVersionOut(
            from_version=f.mnemonic, name=f.name, effective_date=f.effective_date, code_set=f.code_set, to_version=t.mnemonic
        )
        for f, t in svc.versions(db, file_type)
    ]
    return GemVersionPage(items=items, next_cursor=None)


@router.get(
    "/codes",
    response_model=GemCodePage,
    summary="Source codes of a GEMs file",
    description="Lookup of the code field (ICD-9 Dx Code, ICD-10 Proc Code, …): source codes of the file from `search` on, keyset-paged by code.",
    response_description="A page of source codes.",
    responses={404: _NOT_FOUND},
)
def list_codes(
    file_type: GemFileType = FileTypeQuery,
    from_version: str = Query(description="From Grouper Version mnemonic.", min_length=1, max_length=8),
    search: str = Query(default="", max_length=16, description="Start listing at this code (prefix); empty lists from the first code."),
    cursor: str | None = Query(default=None, max_length=16, description="`next_cursor` of the previous page; omit for the first page."),
    limit: int = Query(default=20, ge=1, le=svc.CODES_PAGE_MAX, description="Page size (1–50, default 20)."),
    db: Session = DbSession,
) -> GemCodePage:
    items, next_cursor = svc.source_codes(db, file_type, from_version, search.strip(), cursor, limit)
    return GemCodePage(items=[GemCodeOut(**i) for i in items], next_cursor=next_cursor)


@router.get(
    "/mappings",
    response_model=GemMappingOut,
    summary="View a code's GEMs",
    description="View: the source code's title and every target code it maps to, with the GEMs flags (approximate, no map, combination, scenario, choice list).",
    response_description="The code's mappings.",
    responses={404: _NOT_FOUND},
)
def get_mappings(
    file_type: GemFileType = FileTypeQuery,
    from_version: str = Query(description="From Grouper Version mnemonic.", min_length=1, max_length=8),
    code: str = Query(description="Source code, e.g. `002.0` or `A01.00`.", min_length=1, max_length=16),
    db: Session = DbSession,
) -> GemMappingOut:
    return GemMappingOut(**svc.mappings(db, file_type, from_version, code.strip()))


@router.post(
    "/reports",
    response_model=ReportRunOut,
    status_code=status.HTTP_201_CREATED,
    summary="Request the GEMs report",
    description=(
        "GEMs Report: the mappings of a file (all codes, selected codes or a mnemonic range; active, "
        "inactive or all; with or without overrides) sent to the chosen print destination."
    ),
    response_description="The recorded report request.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def create_report(body: GemReportCreate, db: Session = DbSession) -> ReportRunOut:
    criteria = body.model_dump(exclude={"destination", "copies"})
    return ReportRunOut.model_validate(svc.request_report(db, criteria, body.destination, body.copies))
