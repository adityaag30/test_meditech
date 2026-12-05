"""Schemas of Compile Selected Accounts (selection files) and the Submission Management Desktop
(Patient List Criteria, worklist home, account lists)."""

from __future__ import annotations

import datetime as dt
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field

CompileType = Literal["Patient", "Statistical"]
CompileStatus = Literal["New", "Compiled"]
LimitType = Literal["", "Sampling of Accounts"]
LimitWithin = Literal["", "All"]
Operator = Literal[
    "",
    "Equal To",
    "Not Equal To",
    "In Range",
    "Exclude Range",
    "Exists",
    "Does Not Exist",
    "Contains Any",
    "Not Contains Any",
    "Contains All",
    "Not Contains All",
    "In List",
    "Not In List",
]
FieldKind = Literal["text", "date", "number"]


class DataFieldDef(BaseModel):
    """One selectable data field of the Data Field / Sort Field lookups (bounded catalog)."""

    key: str = Field(description="Data field key stored on criteria rows.", examples=["acct_ref_facility"], max_length=40)
    label: str = Field(description="Data field name shown in the grids.", examples=["Acct Ref Facility"], max_length=60)
    indexed: bool = Field(description="Whether the field is indexed (drawn `Y` in the Indexed column).", examples=[False])
    kind: FieldKind = Field(description="Value type: text, date (YYYY-MM-DD values) or number.", examples=["text"])
    lookup: str | None = Field(
        description="Dictionary slug whose entries the value lookup lists; null when values are typed.",
        examples=["referral-source"],
    )


class DataFieldPage(BaseModel):
    """Data field lookup result (the whole bounded catalog, filtered by the search)."""

    items: list[DataFieldDef] = Field(description="Matching data fields in name order.")
    next_cursor: str | None = Field(description="Always null: the catalog fits one page.", examples=[None])


class CriteriaRow(BaseModel):
    """One Sort Field or Data Field row."""

    field_key: str = Field(description="Data field key (see the data field lookup).", examples=["acct_ref_facility"], min_length=1, max_length=40)
    operator: Operator = Field(default="", description="Operator; empty on a sort row without a range.", examples=["Exists"])
    from_value: str = Field(default="", description="From Value (Equal To / range operators).", examples=[""], max_length=80)
    thru_value: str = Field(default="", description="Thru Value (range operators).", examples=[""], max_length=80)
    thru_exact: bool = Field(default=False, description="Thru Exact: the Thru Value is matched exactly, not as a prefix.", examples=[False])
    values: list[str] = Field(default_factory=list, description="Values of list / contains operators.", examples=[["41"]], max_length=50)


class CriteriaRowOut(CriteriaRow):
    """A criteria row with its data field's display name and index flag."""

    label: str = Field(description="Data field name.", examples=["Acct Ref Facility"])
    indexed: bool = Field(description="Whether the data field is indexed.", examples=[False])
    type: str = Field(description="Sort type shown in the Sort Field grid (`Account`); empty on data rows.", examples=["Account"])


class SelectionFileSave(BaseModel):
    """Compile request: the selection file definition (a new file when `file_number` is null)."""

    file_number: int | None = Field(default=None, description="File to recompile; null creates a new file.", examples=[1], ge=1)
    title: str = Field(description="Title.", examples=["File number 2"], min_length=1, max_length=80)
    facilities: list[str] = Field(description="Facility mnemonics to compile from.", examples=[["MCBV", "MCCH"]], min_length=1, max_length=40)
    compile_type: CompileType = Field(default="Patient", description="Compile Type.", examples=["Patient"])
    copy_from_file_number: int | None = Field(default=None, description="Copy from File Number.", examples=[None], ge=1)
    limit_type: LimitType = Field(default="", description="Limit Type; empty for no limit.", examples=["Sampling of Accounts"])
    limit_within: LimitWithin = Field(default="", description="Limit Within (required with a limit type).", examples=["All"])
    limit_count: int | None = Field(default=None, description="Limit to X Accounts (required with a limit type).", examples=[45], ge=1, le=10_000)
    sort_fields: list[CriteriaRow] = Field(description="Sort Field rows (at least one).", min_length=1, max_length=10)
    data_fields: list[CriteriaRow] = Field(description="Data Field rows (at least one).", min_length=1, max_length=30)


class FacilityCount(BaseModel):
    """A facility of the file and the number of accounts compiled from it."""

    mnemonic: str = Field(description="Facility mnemonic.", examples=["MCBV"])
    name: str = Field(description="Facility name.", examples=["Marlowe Coast Bayview Hospital"])
    count: int | None = Field(description="Accounts compiled from this facility; null before the first compile.", examples=[0], ge=0)


class SelectionFileDetail(BaseModel):
    """A selection file with its compile status and criteria."""

    file_number: int = Field(description="File Number.", examples=[1], ge=1)
    title: str = Field(description="Title.", examples=["File number 2"])
    compile_type: CompileType = Field(description="Compile Type.", examples=["Patient"])
    compile_status: CompileStatus = Field(description="Compile Status.", examples=["Compiled"])
    user: str | None = Field(description="Mnemonic of the user who compiled it.", examples=["HBR4417"])
    device: str = Field(description="Device the compile reported to.", examples=["No Response"])
    compile_started_at: dt.datetime | None = Field(description="Compile Started (UTC).", examples=["2026-08-01T12:35:00"])
    compile_completed_at: dt.datetime | None = Field(description="Compile Completed (UTC).", examples=["2026-08-01T12:36:00"])
    total_count: int | None = Field(description="Accounts matching the criteria.", examples=[0], ge=0)
    accessible_count: int | None = Field(description="Accounts kept in the file after the limit.", examples=[0], ge=0)
    limit_type: LimitType = Field(description="Limit Type.", examples=["Sampling of Accounts"])
    limit_within: LimitWithin = Field(description="Limit Within.", examples=["All"])
    limit_count: int | None = Field(description="Limit to X Accounts.", examples=[45])
    copy_from_file_number: int | None = Field(description="Copy from File Number.", examples=[None])
    facilities: list[FacilityCount] = Field(description="Facilities with their compiled counts.")
    sort_fields: list[CriteriaRowOut] = Field(description="Sort Field rows.")
    data_fields: list[CriteriaRowOut] = Field(description="Data Field rows.")


class SelectionFileRow(BaseModel):
    """One row of the File Number lookup."""

    file_number: int = Field(description="File Number.", examples=[1], ge=1)
    title: str = Field(description="Title.", examples=["File number 2"])
    compile_status: CompileStatus = Field(description="Compile Status.", examples=["Compiled"])
    accessible_count: int | None = Field(description="Accounts in the file.", examples=[0])
    compile_completed_at: dt.datetime | None = Field(description="Compile Completed (UTC).", examples=["2026-08-01T12:36:00"])


class SelectionFilePage(BaseModel):
    """A keyset page of selection files, highest file number first."""

    items: list[SelectionFileRow] = Field(description="Files of this page.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=[None])


class ListAccount(BaseModel):
    """One account row of a worklist (Patient List Criteria, Recently Accessed, Selection File)."""

    account_number: str = Field(description="Account number.", examples=["V00000001279"])
    name: str = Field(description="Patient name `LAST,FIRST`.", examples=["Quillfeather,Marisol"])
    reg_at: dt.datetime = Field(description="Registration (admit) date/time (UTC).", examples=["2026-07-06T13:44:00"])
    discharge_at: dt.datetime | None = Field(description="Discharge date/time (UTC).", examples=["2026-07-06T15:02:00"])
    location: str = Field(description="Location mnemonic.", examples=["V.LAB"])
    patient_class: str = Field(description="Patient class name.", examples=["Client"])
    abs_status: str = Field(description="ABS status.", examples=["None"])


class ListAccountPage(BaseModel):
    """A keyset page of a worklist's accounts."""

    title: str = Field(description="Worklist heading.", examples=["Recently Accessed"])
    total: int = Field(description="Accounts on the list.", examples=[17], ge=0)
    items: list[ListAccount] = Field(description="Accounts of this page.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=[None])


WorklistStatus = Literal["Unassigned", "Assigned", "Hold", "Complete", "Deleted", "Pending"]
AbstractStatus = Literal["None", "In Process", "Hold", "Final"]
RegistrationStatus = Literal["ADM", "DIS", "DEP", "PRE"]


class PatientListCriteriaSave(BaseModel):
    """Patient List Criteria form (Submission Management Desktop)."""

    facilities: list[str] = Field(default_factory=list, description="Facility mnemonics; empty = every facility.", examples=[["MCBV"]], max_length=40)
    from_reg_date: dt.date | None = Field(default=None, description="From Reg Date.", examples=["2026-08-18"])
    thru_reg_date: dt.date | None = Field(default=None, description="Thru Reg Date.", examples=[None])
    from_discharge_date: dt.date | None = Field(default=None, description="From Discharge Date.", examples=[None])
    thru_discharge_date: dt.date | None = Field(default=None, description="Thru Discharge Date.", examples=[None])
    attending_providers: list[str] = Field(default_factory=list, description="Attending provider mnemonics.", examples=[["EGW8992"]], max_length=50)
    patient_classes: list[str] = Field(default_factory=list, description="Patient class mnemonics.", examples=[["IN"]], max_length=50)
    registration_types: list[str] = Field(default_factory=list, description="Registration type mnemonics.", examples=[["LTCH"]], max_length=50)
    registration_statuses: list[RegistrationStatus] = Field(default_factory=list, description="Registration statuses.", examples=[["DIS"]], max_length=4)
    registration_services: list[str] = Field(default_factory=list, description="Registration service mnemonics.", examples=[["ADOL"]], max_length=50)
    abs_financial_classes: list[str] = Field(default_factory=list, description="ABS financial class names.", examples=[["Capitation"]], max_length=50)
    abstract_statuses: list[AbstractStatus] = Field(default_factory=list, description="Abstract Status check boxes.", examples=[["None"]], max_length=4)
    location_mode: Literal["all", "selected"] = Field(default="all", description="All Locations / Selected Locations.", examples=["all"])
    locations: list[str] = Field(
        default_factory=list,
        description="Location mnemonics: excluded under All Locations, included under Selected Locations.",
        examples=[["V.2ET"]],
        max_length=50,
    )
    from_total_charges: Decimal | None = Field(default=None, description="From Total Charges.", examples=[None], ge=0)
    thru_total_charges: Decimal | None = Field(default=None, description="Thru Total Charges.", examples=[None], ge=0)
    assigned_users: list[str] = Field(default_factory=list, description="Assigned user mnemonics.", examples=[[]], max_length=50)
    worklist_statuses: list[WorklistStatus] = Field(default_factory=list, description="Worklist statuses.", examples=[["Unassigned"]], max_length=6)


class PatientListCriteria(PatientListCriteriaSave):
    """The signed-on user's saved Patient List Criteria and its last compile."""

    compiled_at: dt.datetime | None = Field(description="When the list was last compiled (UTC).", examples=["2026-08-01T12:49:00"])
    account_count: int | None = Field(description="Accounts on the compiled list.", examples=[0], ge=0)


class WorklistEntry(BaseModel):
    """One list of the Home tree."""

    key: str = Field(description="List key used by the account list endpoint.", examples=["recently-accessed"])
    label: str = Field(description="List name.", examples=["Recently Accessed"])
    last_accessed_at: dt.datetime | None = Field(description="Last Accessed/Saved (UTC); null when never used.", examples=["2026-08-01T12:49:00"])
    account_count: int | None = Field(description="Accounts on the list; null when the list has never been built.", examples=[17], ge=0)


class WorklistGroup(BaseModel):
    """A group of the Home tree (General Worklists, Daily Worklists, My Saved Worklists)."""

    name: str = Field(description="Group name.", examples=["General Worklists"])
    lists: list[WorklistEntry] = Field(description="Lists of the group.")


class WorklistHome(BaseModel):
    """The Home tree of the Submission Management Desktop."""

    groups: list[WorklistGroup] = Field(description="Groups in display order.")
