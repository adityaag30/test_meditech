"""Schemas of General Equivalency Mappings (GEMs)."""

from __future__ import annotations

import datetime as dt
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.grouper_routines import PrintDestination

GemFileType = Literal["dx_9_10", "dx_10_9", "pcs_9_10", "pcs_10_9"]


class GemVersionOut(BaseModel):
    """A grouper version with a GEMs file of the selected type (GEMs Grouper Versions)."""

    from_version: str = Field(description="From Grouper Version.", examples=["42"])
    name: str = Field(description="Name of the From version.", examples=["Version 42"])
    effective_date: dt.date = Field(description="Effective date of the From version.", examples=["2024-10-01"])
    code_set: str = Field(description="Code set.", examples=["ICD10"])
    to_version: str = Field(description="To Grouper Version the file maps into.", examples=["43"])


class GemVersionPage(BaseModel):
    """Lookup page (bounded: one row per grouper update, `next_cursor` always null)."""

    items: list[GemVersionOut] = Field(description="Versions, newest first.")
    next_cursor: str | None = Field(description="Always null (bounded list).", examples=[None])


class GemCodeOut(BaseModel):
    """A source code of a GEMs file."""

    code: str = Field(description="Source code.", examples=["002.0"])
    name: str = Field(description="Source code title.", examples=["Typhoid fever"])


class GemCodePage(BaseModel):
    """Keyset page of source codes."""

    items: list[GemCodeOut] = Field(description="Codes in code order.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=["004.1"])


class GemTargetOut(BaseModel):
    """One target of a source code."""

    target_code: str = Field(description="Target code.", examples=["A01.00"])
    target_name: str = Field(description="Target code title.", examples=["Typhoid fever, unspecified"])
    approximate: bool = Field(description="Approximate flag.", examples=[True])
    no_map: bool = Field(description="No Map flag.", examples=[False])
    combination: bool = Field(description="Combination flag.", examples=[False])
    scenario: int = Field(description="Scenario of a combination entry (0 = none).", examples=[0], ge=0)
    choice_list: int = Field(description="Choice list of a combination entry (0 = none).", examples=[0], ge=0)
    override: bool = Field(description="Entered through GEMs Overrides.", examples=[False])


class GemMappingOut(BaseModel):
    """View: a code and every target it maps to."""

    file_type: GemFileType = Field(description="Select File Type.", examples=["dx_9_10"])
    from_version: str = Field(description="From Grouper Version.", examples=["42"])
    to_version: str = Field(description="To Grouper Version.", examples=["43"])
    source_code: str = Field(description="Source code.", examples=["002.0"])
    source_name: str = Field(description="Source code title.", examples=["Typhoid fever"])
    targets: list[GemTargetOut] = Field(description="Targets in scenario / choice-list order.")


class GemReportCreate(BaseModel):
    """GEMs Report criteria and print destination."""

    file_type: GemFileType = Field(description="Select File Type.", examples=["pcs_10_9"])
    from_version: str = Field(description="From Grouper Version.", examples=["42"], min_length=1, max_length=8)
    include: Literal["all", "selected", "range"] = Field(description="Include: All, Selected codes, or a Range.", examples=["all"])
    codes: list[str] = Field(default_factory=list, description="Selected source codes (Include Selected).", examples=[["0016078"]], max_length=200)
    from_mnemonic: str | None = Field(default=None, description="From Mnemonic (Include Range).", examples=["0016070"], max_length=16)
    thru_mnemonic: str | None = Field(default=None, description="Thru Mnemonic (Include Range).", examples=["00160KB"], max_length=16)
    active: Literal["yes", "no", "all"] = Field(description="Active mappings only (Yes), inactive (No) or All.", examples=["yes"])
    include_override: bool = Field(description="Include Override mappings.", examples=[False])
    destination: PrintDestination = Field(description="Print destination.", examples=["Preview"])
    copies: int = Field(default=1, description="Copies.", examples=[1], ge=1, le=99)
