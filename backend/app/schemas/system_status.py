"""Schemas of Abstracting System Status (Main and Statistics tabs)."""

from __future__ import annotations

import datetime as dt
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

JobStatus = Literal["Completed", "Not Started", "Running"]


class SystemJobOut(BaseModel):
    """One run (or step) of an abstracting background job."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(description="Job id.", examples=[812])
    job_description: str = Field(description="Job Description.", examples=["Coding Stats: Finalized"], max_length=60)
    stats_date: dt.date | None = Field(description="Stats Date / Run Date.", examples=["2026-07-31"])
    fiscal_calendar: str = Field(description="Fiscal Calendar (JANDEC), empty for calendar statistics.", examples=["JANDEC"])
    file_num: str = Field(description="File Num of a submission file.", examples=[""])
    status: JobStatus = Field(description="Job status.", examples=["Completed"])
    started_at: dt.datetime | None = Field(description="Start Date/Time (UTC).", examples=["2026-08-01T04:00:00"])
    ended_at: dt.datetime | None = Field(description="End Date/Time (UTC).", examples=["2026-08-01T04:03:00"])
    client: str = Field(description="Client device that ran the job.", examples=["MCWQBGC02EFL2"])
    last_updated_at: dt.datetime | None = Field(description="Last Upd Date/Time (UTC).", examples=["2026-08-01T04:15:00"])
    schedule: str = Field(description="Schedule of a submission file.", examples=[""])
    file_type: str = Field(description="Type of a submission file.", examples=[""])


class StatusFacility(BaseModel):
    """A facility listed in the Facility list box."""

    model_config = ConfigDict(from_attributes=True)

    mnemonic: str = Field(description="Facility mnemonic.", examples=["MCCH"], max_length=16)
    name: str = Field(description="Facility name.", examples=["Marlowe Coast Kendall Hospital"], max_length=60)


class SystemJobGroup(BaseModel):
    """A run with its steps (Midnight Run jobs, Daily Statistics compiles)."""

    job: SystemJobOut = Field(description="The run.")
    children: list[SystemJobOut] = Field(description="Its steps, in run order.")


class SystemStatusMain(BaseModel):
    """Main tab: Midnight Run, Daily Charge Txn Compile, Scheduled Submission Files."""

    facility: str = Field(description="Facility mnemonic.", examples=["MCCH"])
    midnight_runs: list[SystemJobGroup] = Field(description="Most recent midnight runs (≤30) with their jobs, newest first.")
    daily_charges: list[SystemJobOut] = Field(description="Most recent daily charge compiles (≤30), newest first.")
    charges_posted_on: dt.date | None = Field(description="Charges Posted On.", examples=["2025-12-14"])
    submissions: list[SystemJobGroup] = Field(description="Scheduled submission file runs (≤30) with their files.")


class SystemStatusStatistics(BaseModel):
    """Statistics tab: daily, monthly, yearly and daily capacity statistics jobs."""

    facility: str = Field(description="Facility mnemonic.", examples=["MCCH"])
    daily: list[SystemJobGroup] = Field(description="Daily Statistics compiles (≤60) with their steps, newest first.")
    daily_last_compiled: dt.date | None = Field(description="Last Compiled Date.", examples=["2026-07-31"])
    daily_last_purged: dt.date | None = Field(description="Last Purged Date.", examples=["2026-02-01"])
    monthly: list[SystemJobOut] = Field(description="Monthly Statistics compiles (≤24), newest first.")
    last_compiled_calendar_month: dt.date | None = Field(description="Last Compiled Calendar Month (its last day).", examples=["2026-07-31"])
    last_compiled_fiscal_month: dt.date | None = Field(description="Last Compiled Fiscal Month (its last day).", examples=["2026-07-31"])
    yearly: list[SystemJobOut] = Field(description="Yearly Statistics compiles (≤10), newest first.")
    last_compiled_calendar_year: dt.date | None = Field(description="Last Compiled Calendar Year (its last day).", examples=[None])
    last_compiled_fiscal_year: dt.date | None = Field(description="Last Compiled Fiscal Year (its last day).", examples=[None])
    capacity: list[SystemJobOut] = Field(description="Daily Capacity Statistics compiles of all facilities (≤60), newest first.")
    capacity_last_compiled: dt.date | None = Field(description="Last Compiled Date of capacity statistics.", examples=["2026-07-31"])
    capacity_last_purged: dt.date | None = Field(description="Last Purged Date of capacity statistics.", examples=[None])
