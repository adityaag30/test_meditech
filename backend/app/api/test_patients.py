"""Enter/Edit Test Patient Data."""

from __future__ import annotations

from fastapi import APIRouter, Path, status
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.test_patient import (
    CalculateIn,
    RegistrationTypeOut,
    RegistrationTypePage,
    TestPatientIn,
    TestPatientOut,
)
from app.services import test_patient_service as svc

router = APIRouter(prefix="/test-patients", tags=["Test Patients"])

_NOT_FOUND = {
    "description": "Test case, facility, class or grouper version not found.",
    "content": {"application/json": {"example": {"detail": "Test patient 12 not found"}}},
}
_INVALID = {
    "description": "Invalid values (Discharge before Admit, a code not valid in the DRG version, no diagnosis).",
    "content": {"application/json": {"example": {"detail": "Cannot be less than Admit Date."}}},
}

PatientPath = Path(description="Test case id.", ge=1)


@router.get(
    "/registration-types",
    response_model=RegistrationTypePage,
    summary="Registration Type Lookup",
    description="Registration types a test case can be grouped as (Inpatient, Newborn). Fixed list; `next_cursor` is always null.",
    response_description="Registration types.",
)
def list_registration_types() -> RegistrationTypePage:
    return RegistrationTypePage(
        items=[RegistrationTypeOut.model_validate({"code": c, "name": n}) for c, n in svc.REGISTRATION_TYPES],
        next_cursor=None,
    )


@router.get(
    "/current",
    response_model=TestPatientOut | None,
    summary="Current test case",
    description="The signed-on user's most recently saved test case; null when the user has none yet (the screen opens empty).",
    response_description="The test case, or null.",
)
def get_current(db: Session = DbSession) -> TestPatientOut | None:
    patient = svc.current(db)
    return TestPatientOut(**svc.view(db, patient)) if patient else None


@router.post(
    "",
    response_model=TestPatientOut,
    status_code=status.HTTP_201_CREATED,
    summary="Save a new test case (OK)",
    description="OK on the Patient tab of a new test: stores the test patient. Required: Facility, Registration Type, ABS Financial Class, Patient Class, dates, Disch Disposition, Birth Sex and Age.",
    response_description="The stored test case.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def create_patient(body: TestPatientIn, db: Session = DbSession) -> TestPatientOut:
    return TestPatientOut(**svc.view(db, svc.create(db, body.model_dump())))


@router.put(
    "/{patient_id}",
    response_model=TestPatientOut,
    summary="Edit a test case (OK)",
    description="OK on the Patient tab of an existing test: replaces the patient values and clears earlier grouping results.",
    response_description="The updated test case.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def update_patient(body: TestPatientIn, patient_id: int = PatientPath, db: Session = DbSession) -> TestPatientOut:
    return TestPatientOut(**svc.view(db, svc.update(db, patient_id, body.model_dump())))


@router.post(
    "/{patient_id}/calculate",
    response_model=TestPatientOut,
    summary="Calculate DRG",
    description=(
        "Stores the Test Case diagnoses and procedures and groups the case with each Medicare grouper "
        "in the DRG Version (Override Grouper Version, else the version in effect on the Discharge "
        "Date): DRG, cost weight, estimated reimbursement and MDC, plus the DRG table."
    ),
    response_description="The test case with its results.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def calculate(body: CalculateIn, patient_id: int = PatientPath, db: Session = DbSession) -> TestPatientOut:
    patient = svc.calculate(db, patient_id, [d.model_dump() for d in body.diagnoses], body.procedures)
    return TestPatientOut(**svc.view(db, patient))
