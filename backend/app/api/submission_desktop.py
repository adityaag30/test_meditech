"""Submission Management Desktop: worklist Home tree, Patient List Criteria and account lists."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Path, Query
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.selection_file import (
    ListAccountPage,
    PatientListCriteria,
    PatientListCriteriaSave,
    WorklistHome,
)
from app.services import submission_service as svc

router = APIRouter(prefix="/submission-desktop", tags=["Submission Management Desktop"])

_INVALID = {
    "description": "A required criterion is missing, a value is invalid, or the cursor is malformed.",
    "content": {"application/json": {"example": {"detail": "From Reg Date or From Discharge Date needs to be filled in"}}},
}
_NOT_FOUND = {
    "description": "The list or selection file does not exist.",
    "content": {"application/json": {"example": {"detail": "Selection file 7 not found"}}},
}


@router.get(
    "/worklists",
    response_model=WorklistHome,
    summary="Home worklist tree",
    description=(
        "General Worklists, Daily Worklists (built today) and My Saved Worklists with each list's "
        "**Last Accessed/Saved** time and account count; lists never built have empty values."
    ),
    response_description="The Home tree.",
)
def worklists(db: Session = DbSession) -> WorklistHome:
    return WorklistHome.model_validate(svc.home(db))


@router.get(
    "/patient-list-criteria",
    response_model=PatientListCriteria,
    summary="Saved Patient List Criteria",
    description="The signed-on user's Patient List Criteria form and the time / size of its last compile (empty form when never saved).",
    response_description="The criteria.",
)
def get_criteria(db: Session = DbSession) -> PatientListCriteria:
    return PatientListCriteria.model_validate(svc.get_criteria(db))


@router.post(
    "/patient-list-criteria/compile",
    response_model=PatientListCriteria,
    summary="Compile the Patient List Criteria",
    description=(
        "Saves the criteria and rebuilds the user's patient list from the accounts that meet them. "
        "**From Reg Date** or **From Discharge Date** is required. Lists are matched with In List semantics; "
        "under All Locations the location list is excluded, under Selected Locations it is included."
    ),
    response_description="The saved criteria with the compiled account count.",
    responses={422: _INVALID},
)
def compile_criteria(body: PatientListCriteriaSave, db: Session = DbSession) -> PatientListCriteria:
    return PatientListCriteria.model_validate(svc.compile_criteria(db, body.model_dump()))


@router.get(
    "/lists/{list_key}/accounts",
    response_model=ListAccountPage,
    summary="Accounts of a worklist",
    description=(
        "Accounts of `patient-list` (compile order), `recently-accessed` (most recent first) or `selection-file` "
        "(compiled order of **file_number**). Keyset-paged."
    ),
    response_description="A page of accounts with the list's total.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def list_accounts(
    list_key: Literal["patient-list", "recently-accessed", "selection-file"] = Path(description="List key."),
    file_number: int | None = Query(default=None, ge=1, description="Selection file number (required for `selection-file`)."),
    cursor: str | None = Query(default=None, description="Opaque cursor from the previous page's `next_cursor`; omit for the first page."),
    limit: int = Query(default=50, ge=1, le=100, description="Rows per page (1–100, default 50)."),
    db: Session = DbSession,
) -> ListAccountPage:
    return ListAccountPage.model_validate(svc.list_accounts(db, list_key, file_number, cursor, limit))
