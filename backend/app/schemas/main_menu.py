"""Schemas of the Main Menu: menu launches (Recent / Frequent) and the session context."""

from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.reference import FacilityOut

TimeZone = Literal[
    "Eastern - US & Canada",
    "Central - US & Canada",
    "Mountain - US & Canada",
    "Pacific - US & Canada",
]

ITEM_KEY_PATTERN = r"^[a-z0-9]+(-[a-z0-9]+)*$"


class MenuLaunchCreate(BaseModel):
    """A Main Menu routine the user just opened."""

    item_key: str = Field(
        description="Key of the launched menu item (the menu's item id).",
        examples=["hold-reason"],
        min_length=1,
        max_length=80,
        pattern=ITEM_KEY_PATTERN,
    )


class MenuLaunchOut(BaseModel):
    """One recorded launch."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(description="Launch identifier.", examples=[412], ge=1)
    item_key: str = Field(
        description="Key of the launched menu item.", examples=["hold-reason"], max_length=80
    )
    launched_at: datetime = Field(
        description="When the item was launched (UTC).", examples=["2026-08-01T15:23:00"]
    )


class MenuUsageItem(BaseModel):
    """A menu item with its use in the user's recent launch window."""

    item_key: str = Field(
        description="Key of the menu item.", examples=["icd-diagnosis"], max_length=80
    )
    launch_count: int = Field(
        description="Launches of the item in the window.", examples=[14], ge=1
    )
    last_launched_at: datetime = Field(
        description="Most recent launch of the item (UTC).", examples=["2026-08-01T15:23:00"]
    )


class MenuUsageList(BaseModel):
    """Recent or Frequent list of the Main Menu."""

    items: list[MenuUsageItem] = Field(
        description="Menu items, most recent (Recent) or most used (Frequent) first."
    )
    window: int = Field(
        description="Number of latest launches the list is computed over.", examples=[500], ge=1
    )


class HimDepartmentOut(BaseModel):
    """One HIM department."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(description="Internal identifier.", examples=[1], ge=1)
    mnemonic: str = Field(
        description="HIM department mnemonic.", examples=["SEFHIM"], min_length=1, max_length=16
    )
    name: str = Field(
        description="HIM department name.", examples=["South East FL Acute HIM Dept"], max_length=80
    )
    active: bool = Field(description="Whether the department is active.", examples=[True])


class HimDepartmentPage(BaseModel):
    """Page of the HIM Department Lookup (shared lookup shape)."""

    items: list[HimDepartmentOut] = Field(description="HIM departments in the requested order.")
    next_cursor: str | None = Field(
        description="Opaque cursor of the next page; always null (bounded catalog).",
        examples=[None],
    )


class SessionContextOut(BaseModel):
    """The session's facility, HIM department and time zone."""

    configured: bool = Field(
        description="False until the user has answered the session prompt; the menu then asks for it.",
        examples=[True],
    )
    facility: FacilityOut | None = Field(description="Selected facility; null until chosen.")
    him_department: HimDepartmentOut | None = Field(
        description="Selected HIM department; the default department until chosen."
    )
    time_zone: TimeZone = Field(
        description="Selected time zone.", examples=["Eastern - US & Canada"]
    )
    updated_at: datetime | None = Field(
        description="When the context was last saved (UTC); null until chosen.",
        examples=["2026-08-01T14:38:00"],
    )


class SessionContextSave(BaseModel):
    """Answer to the session prompt (OK)."""

    facility_mnemonic: str = Field(
        description="Mnemonic of the facility (MIS Facility Lookup).",
        examples=["MCCHAMB"],
        min_length=1,
        max_length=16,
    )
    him_department_mnemonic: str = Field(
        description="Mnemonic of the HIM department (HIM Department Lookup).",
        examples=["SEFHIM"],
        min_length=1,
        max_length=16,
    )
    time_zone: TimeZone = Field(
        description="Time zone of the session.", examples=["Eastern - US & Canada"]
    )
