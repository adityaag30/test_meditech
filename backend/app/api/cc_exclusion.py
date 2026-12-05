"""View Complication/Comorbidity Exclusion."""

from __future__ import annotations

from fastapi import APIRouter, Query, status
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.cc_exclusion import CcCheckOut, CcReportCreate
from app.schemas.grouper_routines import ReportRunOut
from app.services import cc_exclusion_service as svc

router = APIRouter(prefix="/cc-exclusions", tags=["CC Exclusions"])

_NOT_FOUND = {
    "description": "Version or diagnosis not found.",
    "content": {"application/json": {"example": {"detail": "ICD Diagnosis A99.9 (version 43.1) not found"}}},
}
_INVALID = {
    "description": "Thru Principal Dx before From Principal Dx.",
    "content": {"application/json": {"example": {"detail": "Cannot be less than From Prin Dx."}}},
}


@router.get(
    "/check",
    response_model=CcCheckOut,
    summary="Check a CC exclusion",
    description=(
        "Looks up the principal diagnosis's exclusion group and whether the secondary diagnosis "
        "counts as a complication/comorbidity with it under the grouper version: it must be a CC or "
        "MCC and not be on the principal diagnosis group's exclusion list. Without `sec_dx` only the "
        "principal diagnosis is returned."
    ),
    response_description="The record view values.",
    responses={404: _NOT_FOUND},
)
def check(
    version: str = Query(description="Grouper version mnemonic, e.g. `43.1`.", min_length=1, max_length=8),
    prin_dx: str = Query(description="Principal diagnosis (ICD-10-CM), e.g. `A01.00`.", min_length=1, max_length=16),
    sec_dx: str | None = Query(default=None, description="Secondary diagnosis; omit to look up the principal diagnosis only.", max_length=16),
    db: Session = DbSession,
) -> CcCheckOut:
    return CcCheckOut(**svc.check(db, version, prin_dx.strip(), (sec_dx or "").strip() or None))


@router.post(
    "/reports",
    response_model=ReportRunOut,
    status_code=status.HTTP_201_CREATED,
    summary="Request the CC exclusion report",
    description=(
        "Report: the exclusions of the principal diagnoses from **From Principal Dx** through **Thru "
        "Principal Dx** of a grouper version, sent to the chosen print destination. Thru may not sort "
        "before From."
    ),
    response_description="The recorded report request.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def create_report(body: CcReportCreate, db: Session = DbSession) -> ReportRunOut:
    run = svc.request_report(
        db, version=body.version, from_prin_dx=body.from_prin_dx.strip(), thru_prin_dx=body.thru_prin_dx.strip(),
        destination=body.destination, copies=body.copies,
    )
    return ReportRunOut.model_validate(run)
