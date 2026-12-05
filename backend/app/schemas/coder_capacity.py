"""Schemas of the ABS Coder Capacity Override tab (per-day capacities of a coder)."""

from __future__ import annotations

import datetime as dt
from typing import Literal

from pydantic import BaseModel, Field

Weekday = Literal["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]


class CapacityDay(BaseModel):
    """One day of the Capacity grid."""

    date: dt.date = Field(description="The day.", examples=["2026-08-24"])
    weekday: Weekday = Field(description="Day of the week.", examples=["Monday"])
    current_capacity: int | None = Field(
        description=(
            "Records the coder can code that day from the weekly Daily Coding Capacity in effect "
            "(latest effective date on or before the day); null when none is in effect."
        ),
        examples=[8],
        ge=0,
    )
    override_capacity: int | None = Field(
        description="Override Capacity entered for the day; null when the weekly capacity applies.",
        examples=[3],
        ge=0,
    )


class CapacityDayPage(BaseModel):
    """Every day of a From / Thru Date range (bounded to 366 days, so never paged)."""

    coder: str = Field(description="Coder mnemonic.", examples=["HBR4417"], max_length=16)
    from_date: dt.date = Field(description="First day listed.", examples=["2026-08-24"])
    thru_date: dt.date = Field(description="Last day listed.", examples=["2026-08-25"])
    items: list[CapacityDay] = Field(description="Days of the range in date order.")


class OverrideDay(BaseModel):
    """Override Capacity of one day; null clears the override."""

    date: dt.date = Field(description="Day to override.", examples=["2026-08-24"])
    override_capacity: int | None = Field(
        description="Records the coder can code that day; null removes the override.", examples=[3], ge=0, le=999_999_999
    )


class OverrideSave(BaseModel):
    """Override tab Save: the From / Thru Date range and the days whose override changed."""

    from_date: dt.date = Field(description="From Date of the range.", examples=["2026-08-24"])
    thru_date: dt.date = Field(description="Thru Date of the range (on or after From Date).", examples=["2026-08-25"])
    days: list[OverrideDay] = Field(
        description="Days to set or clear; each must fall inside the range.",
        examples=[[{"date": "2026-08-24", "override_capacity": 3}]],
        max_length=366,
    )


class CoderCreate(BaseModel):
    """New Coder: the staff user whose capacity record is added."""

    coder: str = Field(description="Staff user mnemonic of the coder.", examples=["JLO2208"], min_length=1, max_length=16)


class RecalculationRequest(BaseModel):
    """Recalculate Capacity OK: the Begin / End Date range and the coders to recalculate."""

    begin_date: dt.date = Field(description="Begin Date.", examples=["2026-07-22"])
    end_date: dt.date = Field(description="End Date (on or after Begin Date, at most 366 days later).", examples=["2026-07-31"])
    coders: list[str] = Field(
        description="Coder mnemonics from the ABS Coder Lookup (each must have a capacity record).",
        examples=[["HBR4417", "ROK3391"]],
        min_length=1,
        max_length=50,
    )


class CapacityRecalculationOut(BaseModel):
    """One coder's recalculated capacity for the range."""

    id: int = Field(description="Recalculation row id.", examples=[41])
    coder: str = Field(description="Coder mnemonic.", examples=["HBR4417"], max_length=16)
    coder_name: str = Field(description="Coder name.", examples=["Bramwell,Hollis"], max_length=80)
    begin_date: dt.date = Field(description="Begin Date.", examples=["2026-07-22"])
    end_date: dt.date = Field(description="End Date.", examples=["2026-07-31"])
    days: int = Field(description="Days in the range.", examples=[10], ge=1)
    total_capacity: int = Field(
        description="Sum over the range of each day's Override Capacity, else its weekly capacity.", examples=[64], ge=0
    )
    override_days: int = Field(description="Days whose capacity came from an override.", examples=[1], ge=0)
    run_at: dt.datetime = Field(description="When the recalculation ran (UTC).", examples=["2026-08-01T18:36:00"])
    run_by: str = Field(description="Who ran it.", examples=["Bramwell,Hollis"], max_length=80)


class CapacityRecalculationPage(BaseModel):
    """Recalculations, newest first (keyset-paged)."""

    items: list[CapacityRecalculationOut] = Field(description="Recalculation rows of this page.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=[None])
