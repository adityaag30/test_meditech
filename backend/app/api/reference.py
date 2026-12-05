"""Facilities, staff (Person Lookup), signed-on user."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Query
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.reference import FacilityOut, FacilityPage, StaffUserOut, StaffUserPage
from app.services.reference_service import current_user, lookup_facilities, lookup_staff

router = APIRouter(tags=["Facilities"])
users_router = APIRouter(prefix="/users", tags=["Users"])
staff_router = APIRouter(prefix="/staff", tags=["Staff"])

_NOT_FOUND = {"description": "Not found.", "content": {"application/json": {"example": {"detail": "Not found"}}}}
_INVALID = {"description": "Invalid query parameters."}


@router.get(
    "/facilities",
    response_model=FacilityPage,
    summary="MIS Facility Lookup",
    description=(
        "Facilities of the MIS Facility dictionary for the **MIS Facility Lookup** dialog. "
        "The catalog is small and bounded, so every match is returned on one page "
        "(`next_cursor` is always null); the response keeps the shared lookup shape."
    ),
    response_description="Matching facilities in the requested order.",
    responses={422: _INVALID},
)
def list_facilities(
    db: Session = DbSession,
    search: str = Query(
        default="", max_length=80, description="Prefix of the sort key (mnemonic or name); empty lists every facility."
    ),
    sort: Literal["identifier", "mnemonic", "name"] = Query(
        default="mnemonic", description="Sort / search key: `identifier`, `mnemonic` (default) or `name`."
    ),
) -> FacilityPage:
    rows = lookup_facilities(db, search.strip(), sort)
    return FacilityPage(items=[FacilityOut.model_validate(r) for r in rows], next_cursor=None)


@users_router.get(
    "/me",
    response_model=StaffUserOut,
    summary="Signed-on user",
    description="The staff member signed on to this session (initials on the **User** tile, history device).",
    response_description="The signed-on user.",
    responses={404: _NOT_FOUND},
)
def get_me(db: Session = DbSession) -> StaffUserOut:
    return StaffUserOut.model_validate(current_user(db))


@staff_router.get(
    "",
    response_model=StaffUserPage,
    summary="Person Lookup",
    description=(
        "Staff members for the **Person Lookup** dialog (e.g. the Coder field of the ABS Coder "
        "Capacity Dictionary). The staff catalog is bounded, so every match is returned on one page "
        "(`next_cursor` is always null)."
    ),
    response_description="Matching staff members in the requested order.",
    responses={422: _INVALID},
)
def list_staff(
    db: Session = DbSession,
    search: str = Query(
        default="", max_length=80, description="Prefix of the sort key (name or mnemonic); empty lists everyone."
    ),
    sort: Literal["identifier", "mnemonic", "name"] = Query(
        default="name", description="Sort / search key: `identifier`, `mnemonic` or `name` (default)."
    ),
    providers: bool = Query(default=False, description="`true` lists providers only (the Provider key); default all."),
) -> StaffUserPage:
    rows = lookup_staff(db, search.strip(), sort, providers)
    return StaffUserPage(items=[StaffUserOut.model_validate(r) for r in rows], next_cursor=None)
