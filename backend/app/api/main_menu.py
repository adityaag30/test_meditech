"""Main Menu: launch log (Recent / Frequent), HIM Department Lookup and the session prompt."""

from __future__ import annotations

from typing import Literal, cast

from fastapi import APIRouter, Query, status
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.main_menu import (
    HimDepartmentOut,
    HimDepartmentPage,
    MenuLaunchCreate,
    MenuLaunchOut,
    MenuUsageItem,
    MenuUsageList,
    SessionContextOut,
    SessionContextSave,
    TimeZone,
)
from app.schemas.reference import FacilityOut
from app.services import main_menu_service as svc

router = APIRouter(tags=["Main Menu"])

_INVALID = {
    "description": "Invalid body or query parameters.",
    "content": {
        "application/json": {"example": {"detail": "item_key: String should match pattern"}}
    },
}
_NOT_FOUND = {
    "description": "The facility or HIM department does not exist.",
    "content": {"application/json": {"example": {"detail": "Facility MCXX not found"}}},
}

LimitQuery = Query(
    default=10, ge=1, le=50, description="Maximum number of items to return (1–50, default 10)."
)


@router.post(
    "/menu/launches",
    response_model=MenuLaunchOut,
    status_code=status.HTTP_201_CREATED,
    summary="Record a menu launch",
    description=(
        "Records that the signed-on user opened a Main Menu routine. The launch log feeds the "
        "**Recent** and **Frequent** lists and the last-used item the menu reopens on."
    ),
    response_description="The recorded launch.",
    responses={422: _INVALID},
)
def create_launch(body: MenuLaunchCreate, db: Session = DbSession) -> MenuLaunchOut:
    return MenuLaunchOut.model_validate(svc.record_launch(db, body.item_key))


def _usage(db: Session, order: Literal["recent", "frequent"], limit: int) -> MenuUsageList:
    rows = svc.usage(db, order, limit)
    return MenuUsageList(
        items=[MenuUsageItem(item_key=k, launch_count=c, last_launched_at=t) for k, c, t in rows],
        window=svc.USAGE_WINDOW,
    )


@router.get(
    "/menu/launches/recent",
    response_model=MenuUsageList,
    summary="Recent menu items",
    description=(
        "Distinct menu items the user launched most recently, newest first (the **Recent** list; "
        "the first item is the last-used item). Computed over the latest launches only (`window`), "
        "so the list stays bounded as the launch log grows."
    ),
    response_description="Menu items, most recently launched first.",
    responses={422: _INVALID},
)
def recent_items(db: Session = DbSession, limit: int = LimitQuery) -> MenuUsageList:
    return _usage(db, "recent", limit)


@router.get(
    "/menu/launches/frequent",
    response_model=MenuUsageList,
    summary="Frequent menu items",
    description=(
        "Menu items the user launches most often (the **Frequent** list), by launch count within the "
        "latest launches (`window`), ties broken by the most recent launch."
    ),
    response_description="Menu items, most launched first.",
    responses={422: _INVALID},
)
def frequent_items(db: Session = DbSession, limit: int = LimitQuery) -> MenuUsageList:
    return _usage(db, "frequent", limit)


@router.get(
    "/him-departments",
    response_model=HimDepartmentPage,
    summary="HIM Department Lookup",
    description=(
        "HIM departments for the **HIM Department Lookup** of the session prompt. The catalog is "
        "small and bounded, so every match is returned on one page (`next_cursor` is always null)."
    ),
    response_description="Matching HIM departments in the requested order.",
    responses={422: _INVALID},
)
def list_him_departments(
    db: Session = DbSession,
    search: str = Query(
        default="",
        max_length=80,
        description="Prefix of the sort key (name or mnemonic); empty lists every department.",
    ),
    sort: Literal["identifier", "mnemonic", "name"] = Query(
        default="identifier",
        description="Sort / search key: `identifier` (default, the department name), `mnemonic` or `name`.",
    ),
) -> HimDepartmentPage:
    rows = svc.lookup_him_departments(db, search.strip(), sort)
    return HimDepartmentPage(
        items=[HimDepartmentOut.model_validate(r) for r in rows], next_cursor=None
    )


def _context_out(db: Session) -> SessionContextOut:
    ctx = svc.get_context(db)
    if ctx is None:
        dept = svc.default_him_department(db)
        return SessionContextOut(
            configured=False,
            facility=None,
            him_department=HimDepartmentOut.model_validate(dept) if dept else None,
            time_zone=svc.DEFAULT_TIME_ZONE,
            updated_at=None,
        )
    return SessionContextOut(
        configured=True,
        facility=FacilityOut.model_validate(ctx.facility),
        him_department=HimDepartmentOut.model_validate(ctx.him_department),
        time_zone=cast(TimeZone, ctx.time_zone),
        updated_at=ctx.updated_at,
    )


@router.get(
    "/session-context",
    response_model=SessionContextOut,
    summary="Session context",
    description=(
        "The facility, HIM department and time zone of the signed-on user's session (shown in the "
        "context strip). `configured` is false until the session prompt has been answered; the HIM "
        "department and time zone then hold their defaults and `facility` is null."
    ),
    response_description="The session context.",
)
def get_session_context(db: Session = DbSession) -> SessionContextOut:
    return _context_out(db)


@router.put(
    "/session-context",
    response_model=SessionContextOut,
    summary="Answer the session prompt",
    description=(
        "Saves the facility, HIM department and time zone chosen in the session prompt (**OK**). "
        "Facility and HIM department are given by mnemonic, as the lookups return them."
    ),
    response_description="The saved session context.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def put_session_context(body: SessionContextSave, db: Session = DbSession) -> SessionContextOut:
    svc.save_context(db, body.facility_mnemonic, body.him_department_mnemonic, body.time_zone)
    return _context_out(db)
