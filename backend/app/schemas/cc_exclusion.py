"""Schemas of View Complication/Comorbidity Exclusion."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.grouper_routines import PrintDestination


class CcCheckOut(BaseModel):
    """The record view: diagnoses, exclusion group / index and the CC result."""

    version: str = Field(description="Grouper version.", examples=["43.1"], max_length=8)
    prin_dx: str = Field(description="Principal diagnosis code.", examples=["A01.00"])
    prin_dx_name: str = Field(description="Prin DX Name.", examples=["Typhoid fever, unspecified"])
    prin_dx_exclusion_group: int | None = Field(
        description="Exclusion group of the principal diagnosis; null when the grouper has none.", examples=[4]
    )
    sec_dx: str | None = Field(description="Secondary diagnosis code; null when not entered.", examples=["A01.02"])
    sec_dx_name: str | None = Field(description="Sec DX Name.", examples=["Typhoid fever with heart involvement"])
    sec_dx_exclusion_index: str | None = Field(
        description="Index of the secondary diagnosis in the CC exclusion list; null when it is not a CC.",
        examples=["A01.02"],
    )
    complication_comorbidity: Literal["Yes", "No"] | None = Field(
        description="Whether the secondary diagnosis counts as a complication/comorbidity with this principal diagnosis.",
        examples=["No"],
    )


class CcReportCreate(BaseModel):
    """Report: principal-diagnosis range and print destination."""

    version: str = Field(description="Grouper version.", examples=["43.1"], min_length=1, max_length=8)
    from_prin_dx: str = Field(description="From Principal Dx.", examples=["A01.00"], min_length=1, max_length=16)
    thru_prin_dx: str = Field(description="Thru Principal Dx (not before From).", examples=["A01.09"], min_length=1, max_length=16)
    destination: PrintDestination = Field(description="Print destination.", examples=["Preview"])
    copies: int = Field(default=1, description="Copies.", examples=[1], ge=1, le=99)
