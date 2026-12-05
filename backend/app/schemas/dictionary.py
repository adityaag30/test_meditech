"""Schemas for the generic dictionary screens: entries, history, status, reports."""

from __future__ import annotations

from datetime import date, datetime
from typing import Annotated, Any, Literal

from pydantic import BaseModel, Field

from app.schemas.reference import GrouperVersionOut

YesNoAll = Literal["yes", "no", "all"]
IncludeMode = Literal["all", "selected", "range"]
ReportFormat = Literal["Summary", "Detail"]
PrintDestination = Literal["Preview", "Print", "Download", "Mail", "Archive"]


class DictionaryOut(BaseModel):
    """A dictionary's catalog row plus the version a screen opens with."""

    slug: str = Field(description="URL slug of the dictionary.", examples=["icd-diagnosis"], max_length=64)
    title: str = Field(description="Screen title.", examples=["ICD Diagnosis Dictionary"], max_length=120)
    key_label: str = Field(description="Label of the entry key field.", examples=["ICD Diagnosis"], max_length=60)
    lookup_title: str = Field(
        description="Title of the entry lookup dialog (versioned dictionaries append ' - <version>').",
        examples=["ICD Diagnosis Lookup"],
        max_length=80,
    )
    versioned: bool = Field(description="Entries are kept per grouper version.", examples=[True])
    editable: bool = Field(description="Entries can be changed in Edit mode.", examples=[False])
    has_facilities: bool = Field(description="Entries carry per-facility rows.", examples=[False])
    current_version: GrouperVersionOut | None = Field(
        description=(
            "Version the screen opens with: the grouper version in effect today; null if unversioned or "
            "versioned by a version dictionary (those screens prompt for the version)."
        )
    )
    version_dictionary: str | None = Field(
        default=None,
        description="Slug of the dictionary whose entries are this dictionary's versions; null = grouper versions.",
        examples=["hcpcs-cpt-version"],
        max_length=64,
    )
    version_lookup_title: str | None = Field(
        default=None,
        description="Title of the Version lookup dialog; null if unversioned.",
        examples=["HCPCS/CPT Version Lookup"],
        max_length=80,
    )


class EntrySummary(BaseModel):
    """One row of an entry lookup."""

    id: int = Field(description="Internal entry identifier.", examples=[118], ge=1)
    mnemonic: str = Field(description="Entry mnemonic (the code).", examples=["A01.02"], max_length=40)
    name: str = Field(description="Entry name.", examples=["Typhoid fever with heart involvement"], max_length=255)
    active: bool = Field(description="Whether the entry is active.", examples=[True])
    category: str = Field(
        default="",
        description="Lookup partition (HCPCS level `I` / `II`, code-edit code type `DX` / `HCPCS`); empty when none.",
        examples=["I"],
        max_length=16,
    )
    source: str = Field(
        description="Where the entry comes from (Standard or Customer).", examples=["Standard"], max_length=16
    )
    extra: dict[str, str | None] = Field(
        default_factory=dict,
        description="Attribute columns requested with `attrs` (e.g. a Grouper's Payer), as text.",
        examples=[{"payer": "36"}],
    )


class EntryPage(BaseModel):
    """Keyset page of an entry lookup (the LookupModal contract)."""

    items: list[EntrySummary] = Field(description="Entries on this page, in the requested order.")
    next_cursor: str | None = Field(
        description="Opaque cursor of the next page; null on the last page.", examples=["WyJBMDIuMSIsIDEzN10"]
    )


class FacilityRef(BaseModel):
    """A facility an entry applies to."""

    mnemonic: str = Field(description="Facility mnemonic.", examples=["MCBV"], max_length=16)
    name: str = Field(description="Facility name.", examples=["Marlowe Coast Bayview Hospital"], max_length=80)


class EntryDetail(BaseModel):
    """A dictionary entry with all of its fields."""

    id: int = Field(description="Internal entry identifier.", examples=[118], ge=1)
    dictionary: str = Field(description="Dictionary slug.", examples=["icd-diagnosis"], max_length=64)
    version: str | None = Field(description="Grouper version; null for unversioned dictionaries.", examples=["41.1"])
    mnemonic: str = Field(description="Entry mnemonic.", examples=["A01.02"], max_length=40)
    active: bool = Field(description="Whether the entry is active.", examples=[True])
    name: str = Field(description="Entry name.", examples=["Typhoid fever with heart involvement"], max_length=255)
    category: str = Field(
        default="",
        description="Lookup partition (HCPCS level `I` / `II`, code-edit code type); empty when none.",
        examples=["I"],
        max_length=16,
    )
    source: str = Field(description="Where the entry comes from (Standard or Customer).", examples=["Standard"])
    attributes: dict[str, Any] = Field(
        description="Dictionary-specific fields (booleans for yes/no fields, lists for multiple fields).",
        examples=[{"descriptor_only": False, "descriptor": "", "confidential": False, "code_edits": []}],
    )
    facilities: list[FacilityRef] = Field(description="Facilities the entry applies to (facility-scoped dictionaries).")
    last_edited_at: datetime = Field(description="When the entry was last saved (UTC).", examples=["2026-03-26T10:18:00"])


class EntryUpdate(BaseModel):
    """Edit-mode save of an entry. Omitted fields are left unchanged; attributes are merged."""

    active: bool | None = Field(default=None, description="New active flag.", examples=[True])
    name: str | None = Field(
        default=None, description="New entry name.", examples=["Prebill Review Hold"], min_length=1, max_length=255
    )
    attributes: dict[str, Any] | None = Field(
        default=None,
        description="Dictionary-specific fields to change (merged into the stored attributes).",
        examples=[{"confidential": True}],
    )


class HistoryRow(BaseModel):
    """One Dictionary History transaction."""

    id: int = Field(description="Internal history identifier.", examples=[51], ge=1)
    occurred_at: datetime = Field(description="When the change was saved (UTC).", examples=["2026-03-17T20:59:00"])
    action: Literal["new", "edit"] = Field(description="Kind of change.", examples=["edit"])
    record: str = Field(description="Record section that changed.", examples=["Main"], max_length=40)
    user_name: str = Field(description="User who saved, as Last,First.", examples=["Lowell,Juniper"])
    client: str = Field(description="Client device the change came from.", examples=["MCWQUAP09EFL2"])
    changed_fields: dict[str, Any] = Field(
        description="Field values written by the transaction, keyed like EntryDetail fields / attributes.",
        examples=[{"name": "Prebill Review Hold", "active": True}],
    )


class HistoryPage(BaseModel):
    """Keyset page of history rows, newest first."""

    items: list[HistoryRow] = Field(description="History rows on this page.")
    next_cursor: str | None = Field(description="Opaque cursor of the next page; null on the last page.")


class QueueStatus(BaseModel):
    """One dictionary transaction queue."""

    queue: str = Field(description="Queue name.", examples=["Main"], max_length=8)
    pending_transactions: int = Field(description="Transactions waiting in the queue.", examples=[0], ge=0)
    last_sequence: int = Field(description="Last processed sequence number.", examples=[176198], ge=0)
    last_dictionary: str | None = Field(description="Dictionary of the last processed transaction.", examples=["OM Order Set Dict"])
    last_mnemonic: str | None = Field(description="Entry of the last processed transaction.", examples=["S.EDSAHEM01"])


class SystemStatus(BaseModel):
    """CMS System Status tab of an entry."""

    queues: list[QueueStatus] = Field(description="Dictionary transaction queues.")
    pending_transactions: list[str] = Field(description="Transactions pending for this entry (none when empty).")
    custom_flags: list[str] = Field(description="Custom flags defined for this entry.")
    edit_controls: dict[str, Any] | None = Field(
        description="Edit-control definition of the dictionary; null when it uses the default definition.",
        examples=[{"source": "MCHEF2.T.STD"}],
    )


class ListFilter(BaseModel):
    """Selection of a list-valued attribute (e.g. Include Code Edit + Code Edit list)."""

    include: IncludeMode = Field(description="All, the selected items, or a mnemonic range.", examples=["selected"])
    items: list[str] = Field(default_factory=list, description="Selected mnemonics.", examples=[["PRIN DX MANIFEST"]], max_length=500)
    from_mnemonic: str | None = Field(default=None, description="Range start (Range only).", max_length=40)
    thru_mnemonic: str | None = Field(default=None, description="Range end (Range only).", max_length=40)


class AuditCriteria(BaseModel):
    """Audit criteria (Submission Schedule Audit): the date/time window and the transaction kinds."""

    from_at: datetime = Field(description="From Date/Time (UTC).", examples=["2026-08-14T08:35:00Z"])
    thru_at: datetime = Field(description="Thru Date/Time (UTC); on or after From Date/Time.", examples=["2026-08-30T00:50:00Z"])
    actions: bool = Field(default=True, description="Include dictionary actions (new / edit transactions).", examples=[True])
    runs: bool = Field(default=True, description="Include schedule runs.", examples=[True])


class ReportCriteria(BaseModel):
    """Report criteria entered on the dictionary Report screen."""

    active: YesNoAll = Field(description="Active entries, inactive entries, or all.", examples=["yes"])
    include: IncludeMode = Field(description="All entries, the selected ones, or a mnemonic range.", examples=["selected"])
    entries: list[str] = Field(default_factory=list, description="Selected entry mnemonics.", examples=[["A01.05"]], max_length=500)
    from_mnemonic: str | None = Field(default=None, description="Range start; required when include=range.", examples=["A00"], max_length=40)
    thru_mnemonic: str | None = Field(default=None, description="Range end; required when include=range.", examples=["A09"], max_length=40)
    facilities: list[str] = Field(default_factory=list, description="Facility mnemonics to restrict to (empty = all).", examples=[["MCBV"]], max_length=100)
    attribute_filters: dict[str, Annotated[str, Field(min_length=1, max_length=16)]] = Field(
        default_factory=dict,
        description=(
            "Filters keyed by attribute (or `category`): `yes` / `no` match a boolean attribute, `all` "
            "matches everything, any other value must equal the attribute (e.g. HCPCS level `I`)."
        ),
        examples=[{"confidential": "all", "category": "I"}],
        max_length=12,
    )
    list_filters: dict[str, ListFilter] = Field(
        default_factory=dict, description="Filters on list-valued attributes, keyed by attribute."
    )
    effective_from: date | None = Field(
        default=None,
        description="Effective Date From (dictionaries with dated values: DRG Cost Weight and LOS, DRG Reimbursement Rate); required there.",
        examples=["2026-08-04"],
    )
    effective_thru: date | None = Field(
        default=None,
        description="Effective Date Thru (dictionaries with dated values); required there.",
        examples=["2026-08-27"],
    )
    qualifier: str | None = Field(
        default=None,
        description="Qualifying entry the report is limited to (Grouper Name of the Non-CMS DRG Dictionary); required there.",
        examples=["APR ALL VERSION"],
        max_length=40,
    )
    audit: AuditCriteria | None = Field(
        default=None,
        description="Audit criteria; when set the report lists the entries with transactions in the window.",
    )


class EffectiveDateOut(BaseModel):
    """One effective date of an entry's dated values."""

    effective_date: date = Field(description="Effective date of a value set.", examples=["2023-10-01"])


class EffectiveDatePage(BaseModel):
    """Effective dates of one entry (bounded per entry: every match is returned), newest first."""

    items: list[EffectiveDateOut] = Field(description="Effective dates, newest first.")
    next_cursor: str | None = Field(description="Always null: the list is bounded per entry.", examples=[None])


class ReportRunCreate(BaseModel):
    """Body of a report run: criteria plus the chosen print destination."""

    version: str | None = Field(default=None, description="Grouper version (versioned dictionaries).", examples=["41.1"], max_length=8)
    criteria: ReportCriteria = Field(description="Report criteria.")
    report_format: ReportFormat = Field(description="Summary or Detail layout.", examples=["Summary"])
    destination: PrintDestination = Field(description="Print destination; only Preview produces a document.", examples=["Preview"])
    copies: int = Field(default=1, description="Number of copies.", examples=[1], ge=1, le=99)


class ReportRunOut(BaseModel):
    """A report run and its document header."""

    id: int = Field(description="Report run identifier.", examples=[3], ge=1)
    dictionary: str = Field(description="Dictionary slug.", examples=["hold-reason"])
    title: str = Field(description="Report title.", examples=["Hold Reason Dictionary (Detail)"])
    site: str = Field(description="Site name printed at the top left.", examples=["EFS TEST"])
    version: str | None = Field(description="Grouper version of the report.", examples=[None])
    report_format: ReportFormat = Field(description="Summary or Detail.", examples=["Detail"])
    destination: PrintDestination = Field(description="Print destination.", examples=["Preview"])
    copies: int = Field(description="Copies requested.", examples=[1], ge=1)
    criteria: ReportCriteria = Field(description="Criteria the report ran with.")
    run_at: datetime = Field(description="When the report ran (UTC).", examples=["2026-08-01T15:22:00"])
    run_by: str = Field(description="User who ran the report, as Last First.", examples=["Bramwell Hollis"])


class ReportRow(BaseModel):
    """One entry printed on the report."""

    mnemonic: str = Field(description="Entry mnemonic.", examples=["360_2NDLVL"])
    name: str = Field(description="Entry name.", examples=["Prebill Review Hold"])
    active: bool = Field(description="Active flag.", examples=[True])
    source: str = Field(description="Entry source.", examples=["Customer"])
    attributes: dict[str, Any] = Field(description="Dictionary-specific fields, plus `category` when the entry has one.")
    facilities: list[str] = Field(description="Facility names (Detail format of facility-scoped dictionaries).")


class ReportRowPage(BaseModel):
    """Keyset page of report rows in mnemonic order."""

    items: list[ReportRow] = Field(description="Report rows on this page.")
    next_cursor: str | None = Field(description="Opaque cursor of the next page; null on the last page.")
