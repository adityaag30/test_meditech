"""Schemas of the Abstracting Statistical Desktop (account counts by ABS status, grouped by a
dimension and by day / month / year)."""

from __future__ import annotations

import datetime as dt
from typing import Literal

from pydantic import BaseModel, Field

StatStatus = Literal["unfinalized", "finalized", "other"]
StatDimension = Literal["facility", "patient_class", "financial_class", "reg_type", "location", "abs_status"]
StatPeriod = Literal["Daily", "Monthly", "Yearly"]


class StatisticsCriteriaIn(BaseModel):
    """Criteria of the desktop: the date range and the column period."""

    from_date: dt.date = Field(description="First registration date of the range.", examples=["2026-06-26"])
    thru_date: dt.date = Field(description="Last registration date of the range.", examples=["2026-07-31"])
    period: StatPeriod = Field(default="Daily", description="Column period: Daily, Monthly or Yearly.", examples=["Daily"])


class StatisticsCriteriaOut(StatisticsCriteriaIn):
    """Saved criteria and the range the grid actually covers for the period."""

    range_from: dt.date = Field(description="First date the grid covers (Monthly / Yearly widen the range).", examples=["2026-06-26"])
    range_thru: dt.date = Field(description="Last date the grid covers.", examples=["2026-07-31"])


class StatColumn(BaseModel):
    """One period column of the grid."""

    key: str = Field(description="Bucket key: YYYY-MM-DD, YYYY-MM or YYYY.", examples=["2026-07-28"])
    label: str = Field(description="Column heading.", examples=["07/28/26"])


class StatRow(BaseModel):
    """One grid row: a value of the grouping dimension with its counts per column."""

    key: str = Field(description="Dimension value key (facility mnemonic, patient class mnemonic, …).", examples=["MCBV"])
    label: str = Field(description="Row heading.", examples=["Marlowe Coast Bayview Hospital"])
    counts: list[int] = Field(description="Accounts per column, in column order.", examples=[[388, 391, 523]])
    total: int = Field(description="Range Total of the row.", examples=[10175], ge=0)


class StatGrid(BaseModel):
    """Counts of accounts grouped by a dimension (rows) and a period (columns)."""

    status: StatStatus = Field(description="ABS status group counted.", examples=["unfinalized"])
    dimension: StatDimension = Field(description="Row dimension.", examples=["facility"])
    period: StatPeriod = Field(description="Column period.", examples=["Daily"])
    range_from: dt.date = Field(description="First date covered.", examples=["2026-06-26"])
    range_thru: dt.date = Field(description="Last date covered.", examples=["2026-07-31"])
    columns: list[StatColumn] = Field(description="Period columns, oldest first.")
    rows: list[StatRow] = Field(description="Rows with at least one account, in label order.")
    totals: list[int] = Field(description="Total row: accounts per column.", examples=[[2011, 2043, 2528]])
    grand_total: int = Field(description="Range Total of the Total row.", examples=[51229], ge=0)


class StatBreakdownRow(BaseModel):
    """One value of the drill-down dimension."""

    key: str = Field(description="Dimension value key.", examples=["ER"])
    label: str = Field(description="Dimension value name.", examples=["Emergency Room Patients"])
    count: int = Field(description="Accounts.", examples=[166], ge=0)


class StatBreakdown(BaseModel):
    """Drill-down of one grid cell (or a whole row) by a second dimension."""

    title: str = Field(
        description="Chart title.", examples=["Marlowe Coast Bayview Hospital Unfinalized Patient Class Count For 07/28/26"]
    )
    group_label: str = Field(description="Label of the selected grid row.", examples=["Marlowe Coast Bayview Hospital"])
    rows: list[StatBreakdownRow] = Field(description="Counts per dimension value, in label order.")
    total: int = Field(description="Total of the drill-down.", examples=[523], ge=0)
