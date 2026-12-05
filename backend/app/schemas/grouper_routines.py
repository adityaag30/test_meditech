"""Schemas of Load ABS DRG Update File, Grouper Load Status and grouper inquiry report runs."""

from __future__ import annotations

import datetime as dt
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

PrintDestination = Literal["Preview", "Print", "Download", "Mail", "Archive"]


class WebVersionOut(BaseModel):
    """A grouper version offered on WEB."""

    model_config = ConfigDict(from_attributes=True)

    mnemonic: str = Field(description="Grouper version.", examples=["41.1"], max_length=8)
    code_set: str = Field(description="Code set of the version.", examples=["ICD10"], max_length=8)
    effective_date: dt.date = Field(description="Date the version takes effect.", examples=["2024-04-01"])


class WebVersionList(BaseModel):
    """Every version found on WEB, newest first (bounded catalog, never paged)."""

    items: list[WebVersionOut] = Field(description="WEB Grouper Versions in list order.")


class LoadInfo(BaseModel):
    """Information grid of the routine."""

    from_universe: str = Field(description="Universe the update is downloaded for.", examples=["MCHEF2"])
    from_hcis_database: str = Field(description="HCIS database the update is loaded into.", examples=["EF2 TEST"])
    earliest_version: str | None = Field(description="Oldest grouper version in this system.", examples=["39"])
    latest_version: str | None = Field(description="Newest grouper version in this system.", examples=["43.1"])


class LoadCreate(BaseModel):
    """Load: the Include Version and the checked Grouper Update steps."""

    version: str = Field(description="Include Version (a WEB grouper version).", examples=["41.1"], min_length=1, max_length=8)
    download_programs: bool = Field(description="Download Grouper programs and files.", examples=[True])
    load_programs: bool = Field(description="Load Grouper programs and files.", examples=[True])
    download_instructions: bool = Field(description="Download instructions.", examples=[True])
    load_gems: bool = Field(description="Load GEMs if available.", examples=[False])


class LoadDictionaryOut(BaseModel):
    """Progress of one grouper dictionary in a load."""

    model_config = ConfigDict(from_attributes=True)

    dictionary_name: str = Field(description="Grouper Dictionary Name.", examples=["ICD Diagnosis"], max_length=60)
    status: Literal["Complete", "Not Loaded", "Not Available"] = Field(description="Load status.", examples=["Complete"])
    last_code_loaded: str = Field(description="Last code loaded; empty when nothing was loaded.", examples=["A09"])
    codes_loaded: int = Field(description="Num Codes Loaded.", examples=[94], ge=0)
    codes_in_file: int = Field(description="Num Codes in File.", examples=[94], ge=0)


class GrouperLoadOut(BaseModel):
    """One row of the Grouper Loads grid with its dictionaries."""

    id: int = Field(description="Load id.", examples=[12])
    version: str = Field(description="Grouper version loaded.", examples=["41.1"])
    started_at: dt.datetime = Field(description="Start Date/Time (UTC).", examples=["2026-08-01T22:57:12"])
    ended_at: dt.datetime | None = Field(description="End Date/Time (UTC); null while running.", examples=["2026-08-01T22:58:40"])
    elapsed_time: str = Field(description="Elapsed Time as HH:MM:SS.", examples=["00:01:28"])
    user: str = Field(description="User who ran the load (Last,First).", examples=["Bramwell,Hollis"])
    status: Literal["Complete", "Downloaded"] = Field(description="Load status.", examples=["Complete"])
    steps: list[str] = Field(description="Grouper Update steps that were run.", examples=[["Download Grouper programs and files"]])
    dictionaries: list[LoadDictionaryOut] = Field(description="Grouper dictionaries of the load, in load order.")


class GrouperLoadList(BaseModel):
    """Loads of one grouper version (bounded to the 100 most recent)."""

    version: str = Field(description="Upload Version.", examples=["42"])
    version_name: str = Field(description="Name of the version.", examples=["Version 42"])
    items: list[GrouperLoadOut] = Field(description="Loads sorted by Start Date/Time.")


class ReportRunOut(BaseModel):
    """A report sent to its print destination."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(description="Report run id.", examples=[3])
    report: Literal["cc-exclusion", "gems"] = Field(description="Report requested.", examples=["cc-exclusion"])
    criteria: dict[str, Any] = Field(description="Criteria the report runs with.", examples=[{"from_prin_dx": "A01.00"}])
    destination: PrintDestination = Field(description="Print destination.", examples=["Preview"])
    copies: int = Field(description="Copies.", examples=[1], ge=1, le=99)
    run_at: dt.datetime = Field(description="When the report was requested (UTC).", examples=["2026-08-01T23:10:31"])
