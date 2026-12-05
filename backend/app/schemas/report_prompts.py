"""Schemas of the Medical Records Management report prompts (criteria → print destination → run)."""

from __future__ import annotations

import datetime as dt
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.grouper_routines import PrintDestination

# Short report keys (stored in `report_runs.report`, 16 characters at most).
ReportPromptKey = Literal[
    "activity-log",
    "activity-by-acct",
    "folder-user",
    "scan-status",
    "transfer-perm",
    "forms-audit",
    "chart-doc-error",
    "mrm-parameters",
]

ActivityBy = Literal["SCAN STATUS", "SCANNER", "USER"]
FolderUserType = Literal["FOLDER", "USER"]
ScanReportType = Literal["SCAN FORMS", "ASSIGN FORM ID"]
ScanSortBy = Literal[
    "FOLDER NUM",
    "PATIENT NAME",
    "MED REC NUM",
    "ACCOUNT NUM",
    "PATIENT TYPE",
    "DISCHARGE/SERVICE DATE",
    "COMMENT",
    "USER",
    "LAST ACTIVITY",
    "SCAN STATUS",
]

_DATE = r"^\d{4}-\d{2}-\d{2}$"
_TIME = r"^([01]\d|2[0-3]):[0-5]\d$"


class _Criteria(BaseModel):
    model_config = ConfigDict(extra="forbid")


class ActivityLogCriteria(_Criteria):
    """Activity Log: what the activity is logged by, a date range and optional restrictions."""

    activity_by: ActivityBy | None = Field(default=None, description="Activity by.", examples=["SCANNER"])
    from_date: str | None = Field(default=None, description="*From Date (ISO).", examples=["2026-07-01"], pattern=_DATE)
    thru_date: str | None = Field(default=None, description="*Thru Date (ISO, not before From).", examples=["2026-07-31"], pattern=_DATE)
    restrict_to: list[str] = Field(
        default_factory=list,
        description="Restrict to: scan station mnemonics (Activity by SCANNER) or user mnemonics (Activity by USER).",
        examples=[["HBR4417"]],
        max_length=50,
    )


class AccountCriteria(_Criteria):
    """Patient identification shared by the account-based reports."""

    med_rec_num: str | None = Field(default=None, description="Med Rec Num of the patient.", examples=["B000000820"], max_length=20)
    account_num: str | None = Field(default=None, description="Account Num (must belong to the patient).", examples=["V00000001694"], max_length=20)


class FormsAuditCriteria(AccountCriteria):
    """Edited and Removed Forms Audit Report: patient, date / user / form ranges, activity type."""

    from_date: str | None = Field(default=None, description="*From Date (ISO).", examples=["2026-07-01"], pattern=_DATE)
    thru_date: str | None = Field(default=None, description="*Thru Date (ISO).", examples=["2026-07-31"], pattern=_DATE)
    from_user: str | None = Field(default=None, description="*From User mnemonic.", examples=["ABR1052"], max_length=20)
    thru_user: str | None = Field(default=None, description="*Thru User mnemonic (not before From User).", examples=["ZWE8830"], max_length=20)
    from_form: str | None = Field(default=None, description="*From Form.", examples=["A"], max_length=40)
    thru_form: str | None = Field(default=None, description="*Thru Form (not before From Form).", examples=["Z"], max_length=40)
    activity_type: str | None = Field(default=None, description="Activity Type.", examples=["EDIT"], max_length=20)


class FolderUserCriteria(_Criteria):
    """Folder/User Report: report type, users, a date/time window, trailer summary."""

    report_type: FolderUserType | None = Field(default=None, description="Report Type.", examples=["FOLDER"])
    restrict_to_user: list[str] = Field(
        default_factory=list, description="Restrict to User (staff mnemonics; USER reports only).", examples=[["HBR4417"]], max_length=50
    )
    from_date: str | None = Field(default=None, description="*From Date (ISO).", examples=["2026-01-05"], pattern=_DATE)
    from_time: str | None = Field(default=None, description="*From Time (HH:MM, 24-hour).", examples=["07:00"], pattern=_TIME)
    thru_date: str | None = Field(default=None, description="*Thru Date (ISO).", examples=["2026-02-06"], pattern=_DATE)
    thru_time: str | None = Field(default=None, description="*Thru Time (HH:MM, 24-hour).", examples=["07:45"], pattern=_TIME)
    include_trailer_summary: Literal["Y", "N"] | None = Field(
        default=None, description="Include Trailer Summary Report.", examples=["Y"]
    )


class ScanStatusCriteria(_Criteria):
    """Current Scan Status: report type and sort order."""

    report_type: ScanReportType | None = Field(default=None, description="*Report Type.", examples=["ASSIGN FORM ID"])
    sort_by: ScanSortBy | None = Field(default=None, description="*Sort by.", examples=["PATIENT NAME"])


class TransferCriteria(_Criteria):
    """Transfer to Permanent Storage Report: a date/time window."""

    from_date: str | None = Field(default=None, description="*From Date (ISO).", examples=["2026-01-05"], pattern=_DATE)
    from_time: str | None = Field(default=None, description="*From Time (HH:MM).", examples=["07:00"], pattern=_TIME)
    thru_date: str | None = Field(default=None, description="*Thru Date (ISO).", examples=["2026-02-07"], pattern=_DATE)
    thru_time: str | None = Field(default=None, description="*Thru Time (HH:MM).", examples=["10:00"], pattern=_TIME)


class ChartDocumentRow(_Criteria):
    """One Database / From Date / Thru Date row of the Chart Document Error Report grid."""

    database: str = Field(description="*Database mnemonic, or ALL.", examples=["ALL"], min_length=1, max_length=40)
    from_date: str = Field(description="*From Date: ISO date or BEGINNING.", examples=["BEGINNING"], min_length=1, max_length=10)
    thru_date: str = Field(description="*Thru Date: ISO date or END.", examples=["END"], min_length=1, max_length=10)


class ChartDocumentCriteria(_Criteria):
    """Chart Document Error Report: databases and date ranges."""

    rows: list[ChartDocumentRow] = Field(
        default_factory=list,
        description="Grid rows (at least one).",
        examples=[[{"database": "ALL", "from_date": "BEGINNING", "thru_date": "END"}]],
        max_length=20,
    )


class MrmParametersCriteria(_Criteria):
    """List Medical Records Management Parameters: the facility to list."""

    facility: str | None = Field(default=None, description="For Facility (mnemonic); empty lists every facility.", examples=["MCBV"], max_length=12)


CRITERIA_MODELS: dict[str, type[_Criteria]] = {
    "activity-log": ActivityLogCriteria,
    "activity-by-acct": AccountCriteria,
    "folder-user": FolderUserCriteria,
    "scan-status": ScanStatusCriteria,
    "transfer-perm": TransferCriteria,
    "forms-audit": FormsAuditCriteria,
    "chart-doc-error": ChartDocumentCriteria,
    "mrm-parameters": MrmParametersCriteria,
}


class ReportPromptRunCreate(BaseModel):
    """OK on a report prompt, then OK on Print Destination."""

    criteria: dict[str, Any] = Field(
        description=(
            "Prompt values; the shape depends on the report (`ActivityLogCriteria`, `AccountCriteria`, "
            "`FolderUserCriteria`, `ScanStatusCriteria`, `TransferCriteria`, `FormsAuditCriteria`, "
            "`ChartDocumentCriteria`, `MrmParametersCriteria`). Unknown keys are rejected."
        ),
        examples=[{"report_type": "ASSIGN FORM ID", "sort_by": "PATIENT NAME"}],
    )
    destination: PrintDestination = Field(description="Print destination.", examples=["Preview"])
    copies: int = Field(default=1, description="Copies.", examples=[1], ge=1, le=99)


class ReportPromptRunOut(BaseModel):
    """A report run recorded from a prompt."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(description="Report run id.", examples=[41])
    report: ReportPromptKey = Field(description="Report key.", examples=["scan-status"])
    criteria: dict[str, Any] = Field(description="Criteria the report ran with.", examples=[{"report_type": "SCAN FORMS"}])
    destination: PrintDestination = Field(description="Print destination.", examples=["Preview"])
    copies: int = Field(description="Copies.", examples=[1], ge=1, le=99)
    run_by: str = Field(description="Mnemonic of the user who ran the report.", examples=["HBR4417"])
    run_at: dt.datetime = Field(description="When the report ran (UTC).", examples=["2026-08-01T20:17:31"])
    records_found: int = Field(
        description="Records the report selected; 0 makes the prompt show *No records found.*", examples=[0], ge=0
    )


class ReportPromptRunPage(BaseModel):
    """Runs of one report, newest first (keyset-paginated)."""

    items: list[ReportPromptRunOut] = Field(description="Runs, newest first.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=[None])
