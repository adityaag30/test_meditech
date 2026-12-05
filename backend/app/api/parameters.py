"""ABS parameter screens: ABS Parameters, ABS Toolbox Parameters and Other Vendor Encoder Parameters."""

from __future__ import annotations

from fastapi import APIRouter
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.parameters import AbsParameters, AbsParametersUpdate
from app.services import parameters_service as svc

router = APIRouter(prefix="/abs-parameters", tags=["Parameters"])

_NOT_FOUND = {
    "description": "The ABS parameter record has not been set up.",
    "content": {"application/json": {"example": {"detail": "Parameters ABS not found"}}},
}
_INVALID = {
    "description": (
        "A value is invalid: a facility not on the parameters' Facility list, a coded value missing from "
        "its lookup dictionary, or the same entry twice in one list (`Duplicate Entry`)."
    ),
    "content": {"application/json": {"example": {"detail": "Duplicate Entry: Form Patient Abstract"}}},
}


@router.get(
    "",
    response_model=AbsParameters,
    summary="Get the ABS parameter record",
    description=(
        "Every value of the ABS parameter record, read by three screens:\n\n"
        "- **ABS Parameters** — Main, Stat Reports, General, Billing, Corr Queues and Queries tabs;\n"
        "- **ABS Toolbox Parameters** — Main, Other Vendor and Statistical Desktop tabs (view only);\n"
        "- **Other Vendor Encoder Parameters** — Encoder, Patient Class and ABS Fin. Class Override tabs.\n\n"
        "Per-facility values are keyed by MIS Facility mnemonic; `facilities` gives the Facility list order. "
        "Coded values are mnemonics and `names` resolves them (lookup dictionary slug → mnemonic → name). "
        "The record is a single bounded document (a handful of facilities), so it is never paged. Its "
        "Dictionary History is served by `GET /api/dictionaries/abs-parameters/entries/ABS/history`."
    ),
    response_description="The parameter record.",
    responses={404: _NOT_FOUND},
)
def read_parameters(db: Session = DbSession) -> AbsParameters:
    return AbsParameters.model_validate(svc.get_parameters(db))


@router.put(
    "",
    response_model=AbsParameters,
    summary="Save ABS parameters (Edit mode Save)",
    description=(
        "Edit-mode **Save** of ABS Parameters or Other Vendor Encoder Parameters. Send only the sections "
        "the screen edits; `facility_settings` and `encoder` replace the values of the facilities given "
        "and keep the others. The record and one Dictionary History row per changed record section "
        "(Main, Queries) or changed instance (AgeRanges, DischDispCategories, Facilities, facility lists, "
        "BarLateEditFinClasses, BarCollectionNotesCats, Corr Queues lists, Encoder sections) are written "
        "in one transaction, by the signed-on user from their default device. Nothing is written when "
        "nothing changed."
    ),
    response_description="The saved parameter record.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def save_parameters(body: AbsParametersUpdate, db: Session = DbSession) -> AbsParameters:
    return AbsParameters.model_validate(svc.update_parameters(db, body))
