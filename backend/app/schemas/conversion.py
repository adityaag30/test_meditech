"""Schemas of the ABS Conversion Desktop and ABS Conversion Initialize routines."""

from __future__ import annotations

import datetime as dt
from typing import Literal

from pydantic import BaseModel, Field

RunStatus = Literal["Saved", "Loaded", "Initialized"]
ErrorLogging = Literal["Standard", "Detailed", "None"]
InitializeMode = Literal["all_databases", "single_volume", "all_volumes"]


class ConversionRunRow(BaseModel):
    """One row of the Home grid (and of the ABS Conversion Volume Lookup)."""

    volume: int = Field(description="Volume number.", examples=[12], ge=1)
    description: str = Field(description="Volume description.", examples=["MCBV 2019 inpatient abstracts"], max_length=80)
    active: bool = Field(description="Whether the volume is active.", examples=[True])
    start_time: dt.datetime | None = Field(description="When the load started (UTC); null until read.", examples=["2026-07-14T13:05:00"])
    end_time: dt.datetime | None = Field(description="When the load finished (UTC); null until read.", examples=["2026-07-14T13:48:00"])
    accounts_read: int | None = Field(description="Accounts read from the file.", examples=[4210], ge=0)
    records_read: int | None = Field(description="Records read from the file.", examples=[61873], ge=0)
    status: RunStatus = Field(description="Saved (file not read yet), Loaded or Initialized.", examples=["Loaded"])


class ConversionRunPage(BaseModel):
    """A keyset page of volumes, newest (highest volume) first."""

    items: list[ConversionRunRow] = Field(description="Volumes of this page.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=[None])


class ConversionRunFields(BaseModel):
    """Load File form fields."""

    active: bool = Field(default=True, description="Active.", examples=[True])
    description: str = Field(description="Description.", examples=["MCBV 2019 inpatient abstracts"], min_length=1, max_length=80)
    file_path: str = Field(description="Folder holding the file.", examples=["/conv/abs/mcbv"], min_length=1, max_length=160)
    file_name: str = Field(description="File name.", examples=["MCBV_ABS_2019.DAT"], min_length=1, max_length=80)
    file_header: str = Field(default="", description="File header text.", examples=["ABSCONV V2"], max_length=80)
    file_creation_date: dt.date | None = Field(default=None, description="File creation date.", examples=["2026-07-10"])
    accounts_in_file: int | None = Field(default=None, description="Accounts the file holds.", examples=[4210], ge=0, le=10_000_000)
    save_as_external_file: bool | None = Field(default=None, description="Save as External File.", examples=[False])
    comment: str = Field(default="", description="Volume comment.", examples=["Legacy system cut-over"], max_length=200)
    pre_load_errors_only: bool | None = Field(default=None, description="Pre-Load (Errors Only).", examples=[None])
    disable_mutexes: bool = Field(default=False, description="Disable Mutexes.", examples=[False])
    process_errors_as_warnings: bool | None = Field(default=None, description="Process Errors As Warnings.", examples=[None])
    error_logging: ErrorLogging = Field(default="Standard", description="Error Logging level.", examples=["Standard"])
    suppress_error_logging: bool = Field(default=False, description="Suppress Error Logging.", examples=[False])
    load_client: str = Field(default="", description="Load Client device.", examples=[""], max_length=40)
    allow_multi_processing: bool | None = Field(default=None, description="Allow Multi Processing.", examples=[None])
    multi_process_max_jobs: int | None = Field(default=None, description="Multi Process Max Jobs.", examples=[4], ge=1, le=64)
    multi_process_group: str = Field(default="", description="Multi Process Group.", examples=[""], max_length=40)


class ConversionRunCreate(ConversionRunFields):
    """Load File Save: a new volume (numbered automatically when `volume` is omitted)."""

    volume: int | None = Field(default=None, description="Volume number; the next free number when omitted.", examples=[61], ge=1, le=999_999)


class ConversionRunDetail(ConversionRunFields):
    """A volume with its Load File settings and read results (Summary, Initialize)."""

    volume: int = Field(description="Volume number.", examples=[12], ge=1)
    start_time: dt.datetime | None = Field(description="Read Started (UTC).", examples=["2026-07-14T13:05:00"])
    end_time: dt.datetime | None = Field(description="Read Completed (UTC).", examples=["2026-07-14T13:48:00"])
    accounts_read: int | None = Field(description="Accounts read.", examples=[4210], ge=0)
    records_read: int | None = Field(description="Records read.", examples=[61873], ge=0)
    abs_objects: int | None = Field(description="ABS objects written.", examples=[4198], ge=0)
    error_count: int = Field(description="Errors logged by the load.", examples=[17], ge=0)
    discrepancy_count: int = Field(description="Discrepancies logged by the load.", examples=[3], ge=0)
    status: RunStatus = Field(description="Saved, Loaded or Initialized.", examples=["Loaded"])
    initialized_at: dt.datetime | None = Field(description="When the volume was initialized (UTC).", examples=[None])
    initialized_by: str | None = Field(description="Who initialized it.", examples=[None])
    created_by: str = Field(description="Who saved the volume.", examples=["Bramwell,Hollis"])
    created_at: dt.datetime = Field(description="When the volume was saved (UTC).", examples=["2026-07-10T09:12:00"])


class NextVolume(BaseModel):
    """The number Load File gives a new volume."""

    volume: int = Field(description="Next free volume number.", examples=[61], ge=1)


class InitializeRequest(BaseModel):
    """ABS Conversion Initialize: roll back a volume's load."""

    mode: InitializeMode = Field(description="Initialize Mode; only `single_volume` can run outside a conversion system.", examples=["single_volume"])
    volume: int | None = Field(default=None, description="Initialize By Volume (required for `single_volume`).", examples=[12], ge=1)
    disable_mutexes: bool = Field(default=False, description="Disable Mutexes.", examples=[False])
