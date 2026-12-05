"""ABS Dictionary Mass Edit Routine: one edit applied to many Patient Class entries."""

from __future__ import annotations

from fastapi import APIRouter
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.mass_edit import MassEditEntry, MassEditResult, RehabScreenMassEdit
from app.services import mass_edit_service as svc

router = APIRouter(prefix="/abs-dictionary-mass-edit", tags=["ABS Dictionary Mass Edit"])


@router.post(
    "/patient-class/rehab-dxs-screen",
    response_model=MassEditResult,
    summary="Add Inpatient Rehab Dxs Screen",
    description=(
        "ABS Dictionary Mass Edit Routine **Save** with *Update Dictionary* = Patient Class and "
        "*Edit Options* = Add Inpatient Rehab Dxs Screen. Chooses the Patient Class entries in "
        "scope (all but the excluded classes, or only the selected ones; active at the included "
        "facilities), then adds the *Inpatient Rehab Diagnosis Data* body button with its Hot Key "
        "and Label, Customer-Defined Screen and workload message options. Entries that already "
        "have the screen follow **existing_screens**. Each changed entry gets a Dictionary History "
        "row; everything commits in one transaction."
    ),
    response_description="The patient classes updated and those left unchanged.",
    responses={
        404: {
            "description": "A dictionary the routine reads is not set up.",
            "content": {"application/json": {"example": {"detail": "Dictionary patient-class not found"}}},
        },
        422: {
            "description": "A required field is empty, or a class, facility, screen or recipient group does not exist.",
            "content": {"application/json": {"example": {"detail": "Workload Recipient Group needs to be filled in"}}},
        },
    },
)
def add_rehab_screen(body: RehabScreenMassEdit, db: Session = DbSession) -> MassEditResult:
    result = svc.add_rehab_screen(db, body)
    return MassEditResult(
        updated=[MassEditEntry.model_validate(e) for e in result["updated"]],
        unchanged=[MassEditEntry.model_validate(e) for e in result["unchanged"]],
    )
