"""Record Locator Desktop: Patient Lookup, record status, sign-out / return / request, worklists, reports."""

from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field

PatientLookupMode = Literal["best_match", "med_rec_num", "emr_num", "account_num", "accessed"]
WorklistSource = Literal["requests", "signed_out"]
SignedOutSort = Literal["location_user", "name", "terminal_digit", "emr_number"]
RequestStatus = Literal["Pending", "Filled", "Cancelled"]


class RecordLocatorContext(BaseModel):
    """Session defaults of the desktop and its report prompts."""

    today: date = Field(description="Session date (the desktop's Date Out and Thru Date default).", examples=["2026-08-01"])
    worklist_from_date: date = Field(
        description="Default worklist From Date (the HIM department's look-back).", examples=["2025-08-22"]
    )
    him_dept: str = Field(description="HIM department of the session.", examples=["SEFHIM"], max_length=16)
    site: str = Field(description="Site name printed on report headers.", examples=["EFS TEST"], max_length=40)


class PatientMatch(BaseModel):
    """One row of the Patient Lookup result grid."""

    mrn: str = Field(description="Medical record number.", examples=["B000000820"], max_length=16)
    emr_num: str = Field(description="EMR number.", examples=["M00000822"], max_length=16)
    soc_sec_num: str = Field(description="Masked social security number; empty when none is on file.", examples=[""], max_length=11)
    name: str = Field(description="Patient name `LAST,FIRST`.", examples=["Arden,Zion"], max_length=82)
    birthdate: date = Field(description="Birthdate.", examples=["2000-07-08"])
    age: int = Field(description="Age in years on the session date.", examples=[26], ge=0, le=130)
    birth_sex: str = Field(description="Birth sex as printed (`Male` / `Female`).", examples=["Female"], max_length=10)
    address: str = Field(description="Street address.", examples=["14 Gull Point Rd"], max_length=80)
    city_line: str = Field(description="City, state and ZIP.", examples=["MARLOWE BAY, FL 33180"], max_length=80)
    phone: str = Field(description="Primary phone.", examples=["305-555-0142"], max_length=20)
    other_names: str = Field(description="Other names on file.", examples=[""], max_length=80)
    primary_care_prov: str = Field(description="Primary care provider.", examples=[""], max_length=80)
    weight: int = Field(description="Best-match weight of the row (0 outside the Best Match mode).", examples=[10], ge=0, le=100)


class PatientMatchPage(BaseModel):
    """Keyset page of the Patient Lookup with the match-weight counters."""

    items: list[PatientMatch] = Field(description="Matching patients in the mode's order.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=[None])
    total: int = Field(description="Records Found total for the criteria.", examples=[936], ge=0)
    best: int = Field(description="Matches weighing 25 or more.", examples=[0], ge=0)
    probable: int = Field(description="Matches weighing 16 to 24.", examples=[0], ge=0)
    possible: int = Field(description="Matches weighing 13 to 15.", examples=[0], ge=0)


class PortionOut(BaseModel):
    """One record portion of a patient."""

    id: int = Field(description="Portion id.", examples=[41], ge=1)
    label: str = Field(description="Portion as listed (account and portion type).", examples=["V00000001694 Chart"], max_length=60)
    portion_type: str = Field(description="Kind of portion.", examples=["Chart"], max_length=30)
    account_number: str = Field(description="Visit the portion belongs to; empty for a patient-level portion.", examples=["V00000001694"], max_length=16)
    visit_date: date | None = Field(description="Admit date of that visit.", examples=["2026-07-07"])
    signed_out: bool = Field(description="Whether the portion is currently signed out.", examples=[False])


class PortionPage(BaseModel):
    """Portion Lookup page (LookupModal contract)."""

    items: list[PortionOut] = Field(description="Portions of the patient.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=[None])


class SignoutOut(BaseModel):
    """A portion signed out (open, or returned)."""

    id: int = Field(description="Sign-out id.", examples=[512], ge=1)
    portion_id: int = Field(description="Portion id.", examples=[41], ge=1)
    portion: str = Field(description="Portion label.", examples=["V00000001694 Chart"], max_length=60)
    signed_out_to: str = Field(description="Location name or user name.", examples=["1 NEURO ICU"], max_length=80)
    date_out: date = Field(description="Date out.", examples=["2026-08-01"])
    comment: str = Field(description="Sign-out comment.", examples=["Peer review packet"], max_length=80)
    returned_at: datetime | None = Field(description="When it came back (UTC); null while out.", examples=[None])


class RequestOut(BaseModel):
    """A record request."""

    id: int = Field(description="Request id.", examples=[77], ge=1)
    portion_id: int = Field(description="Portion id.", examples=[41], ge=1)
    portion: str = Field(description="Portion label.", examples=["V00000001694 Chart"], max_length=60)
    requester: str = Field(description="Requesting user.", examples=["Bramley,Gina"], max_length=80)
    location: str = Field(description="Deliver-to location; empty when none.", examples=["1 ICU"], max_length=80)
    reason: str = Field(description="Chart request reason name.", examples=["Medicare"], max_length=80)
    priority: int = Field(description="Priority (1 = most urgent).", examples=[1], ge=1, le=9)
    date_needed: date = Field(description="Date needed.", examples=["2026-08-03"])
    comment: str = Field(description="Request comment.", examples=[""], max_length=80)
    status: RequestStatus = Field(description="Pending, Filled or Cancelled.", examples=["Pending"])


class PermanentLocationOut(BaseModel):
    """Permanent filing location of a portion."""

    portion: str = Field(description="Portion label.", examples=["V00000001694 Chart"], max_length=60)
    from_date: date | None = Field(description="Filed there since.", examples=["2026-07-09"])
    thru_date: date | None = Field(description="Filed there until; null while current.", examples=[None])
    location: str = Field(description="Location name.", examples=["HIM FILE ROOM"], max_length=80)
    comment: str = Field(description="Filing comment.", examples=["Shelf B-12"], max_length=80)


class RecordStatus(BaseModel):
    """A patient's banner and the status of their paper record (single mode, Record Inquiry)."""

    mrn: str = Field(description="Medical record number.", examples=["B000000820"], max_length=16)
    emr_num: str = Field(description="EMR number.", examples=["M00000822"], max_length=16)
    name: str = Field(description="Patient name `LAST,FIRST`.", examples=["Arden,Zion"], max_length=82)
    age: int = Field(description="Age on the session date.", examples=[26], ge=0, le=130)
    birth_sex: str = Field(description="Birth sex letter.", examples=["M"], max_length=1)
    birthdate: date = Field(description="Birthdate.", examples=["2000-07-08"])
    special_indicators: str = Field(description="Special indicators.", examples=["None"], max_length=40)
    portion_count: int = Field(description="Number of record portions.", examples=[2], ge=0)
    signed_out: list[SignoutOut] = Field(description="Portions currently signed out.")
    pending_requests: list[RequestOut] = Field(description="Pending requests.")
    permanent_locations: list[PermanentLocationOut] = Field(description="Permanent filing locations.")


class SignOutItem(BaseModel):
    """One record row of a sign-out (batch grid row or the single record)."""

    mrn: str = Field(description="Medical record number of the row.", examples=["B000000820"], min_length=1, max_length=16)
    portion_id: int | None = Field(description="Portion to sign out; required.", examples=[41], ge=1)


class SignOutRequest(BaseModel):
    """Sign Out Record Portions To: a location or a user, date out, comment and the records."""

    location_id: int | None = Field(default=None, description="Location dictionary entry id.", examples=[3101], ge=1)
    user_id: int | None = Field(default=None, description="Staff user id (instead of a location).", examples=[12], ge=1)
    date_out: date | None = Field(description="Date out; required.", examples=["2026-08-01"])
    comment: str = Field(default="", description="Comment.", examples=["Peer review packet"], max_length=80)
    form: Literal["SignOutBatch", "SignOut"] = Field(
        default="SignOutBatch", description="Screen the request comes from (names the fields in errors).", examples=["SignOutBatch"]
    )
    items: list[SignOutItem] = Field(description="Records to sign out.", min_length=1, max_length=200)


class SignOutResult(BaseModel):
    """Outcome of a sign-out."""

    signed_out: int = Field(description="Portions signed out.", examples=[3], ge=0)
    transferred: int = Field(description="Of those, portions that were already out and were moved.", examples=[0], ge=0)
    requests_filled: int = Field(description="Pending requests for those portions marked Filled.", examples=[0], ge=0)


class ReturnRequest(BaseModel):
    """Return signed-out portions."""

    signout_ids: list[int] = Field(description="Open sign-outs to close.", examples=[[512]], min_length=1, max_length=200)


class ReturnResult(BaseModel):
    """Outcome of a return."""

    returned: int = Field(description="Sign-outs closed.", examples=[1], ge=0)


class NewRecordRequest(BaseModel):
    """Request a portion."""

    portion_id: int | None = Field(description="Portion requested; required.", examples=[41], ge=1)
    requester_id: int | None = Field(description="Requesting staff user id; required.", examples=[12], ge=1)
    location_id: int | None = Field(default=None, description="Deliver-to location entry id.", examples=[3101], ge=1)
    reason_id: int | None = Field(description="Chart request reason entry id; required.", examples=[3201], ge=1)
    priority: int | None = Field(description="Priority 1–9; required.", examples=[1], ge=1, le=9)
    date_needed: date | None = Field(description="Date needed; required.", examples=["2026-08-03"])
    comment: str = Field(default="", description="Comment.", examples=["Needed for peer review"], max_length=80)


class CancelRequests(BaseModel):
    """Cancel pending requests."""

    request_ids: list[int] = Field(description="Pending requests to cancel.", examples=[[77]], min_length=1, max_length=200)


class CancelResult(BaseModel):
    """Outcome of Cancel Req."""

    cancelled: int = Field(description="Requests cancelled.", examples=[1], ge=0)


class WorklistRow(BaseModel):
    """One row of a compiled worklist (requests or signed-out records)."""

    id: int = Field(description="Request or sign-out id.", examples=[77], ge=1)
    mrn: str = Field(description="Med Rec Num.", examples=["B000000820"], max_length=16)
    name: str = Field(description="Patient name.", examples=["Arden,Zion"], max_length=82)
    portion: str = Field(description="Portion label.", examples=["V00000001694 Chart"], max_length=60)
    who: str = Field(description="Requester (requests) or Signed Out To (signed-out records).", examples=["Bramley,Gina"], max_length=80)
    reason: str = Field(description="Request reason (requests) or comment (signed-out records).", examples=["Medicare"], max_length=80)
    on_date: date = Field(description="Date Needed (requests) or Date Out (signed-out records).", examples=["2026-08-03"])
    priority: int | None = Field(description="Priority (requests only).", examples=[1])


class WorklistPage(BaseModel):
    """Keyset page of a compiled worklist."""

    items: list[WorklistRow] = Field(description="Worklist rows.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=[None])


class SignedOutReportCriteria(BaseModel):
    """Signed Out Records Report prompt."""

    location_ids: list[int] = Field(default_factory=list, description="Locations; empty = every location.", examples=[[3101]], max_length=50)
    user_ids: list[int] = Field(default_factory=list, description="Users; empty = every user.", examples=[[12]], max_length=50)
    signed_out_on_before: date | None = Field(description="Signed Out On/Before; required.", examples=["2026-08-01"])
    page_break: bool | None = Field(description="Page Break for New Location/User; required.", examples=[True])
    sort_by: SignedOutSort = Field(default="location_user", description="Sort By radio.", examples=["location_user"])
    destination: Literal["Preview", "Print", "Download", "Mail", "Archive"] = Field(
        default="Preview", description="Print destination (only Preview produces a document).", examples=["Preview"]
    )
    copies: int = Field(default=1, description="Copies.", examples=[1], ge=1, le=99)


class ProductivityReportCriteria(BaseModel):
    """Record Locator Productivity Report prompt."""

    supervisor_ids: list[int] = Field(default_factory=list, description="Supervisors (printed in the header).", examples=[[12]], max_length=50)
    user_ids: list[int] = Field(default_factory=list, description="Users; empty = every user with activity.", examples=[[14]], max_length=50)
    from_date: date | None = Field(description="From Date; required.", examples=["2025-08-03"])
    thru_date: date | None = Field(description="Thru Date; required.", examples=["2026-08-01"])
    destination: Literal["Preview", "Print", "Download", "Mail", "Archive"] = Field(
        default="Preview", description="Print destination (only Preview produces a document).", examples=["Preview"]
    )
    copies: int = Field(default=1, description="Copies.", examples=[1], ge=1, le=99)


class ReportRunOut(BaseModel):
    """Header of a report run (the preview sheet header)."""

    id: int = Field(description="Run id.", examples=[9], ge=1)
    report: Literal["signed-out", "productivity"] = Field(description="Report kind.", examples=["signed-out"])
    site: str = Field(description="Site printed at the left.", examples=["EFS TEST"], max_length=40)
    title: str = Field(description="Report title.", examples=["Signed Out Records by Location/User"], max_length=80)
    subtitle: str = Field(description="Criteria line under the title.", examples=["Signed Out On/Before 08/01/26"], max_length=120)
    run_at: datetime = Field(description="When it ran (UTC).", examples=["2026-08-01T09:37:00"])
    run_by: str = Field(description="Who ran it.", examples=["Bramwell,Hollis"], max_length=80)
    page_break: bool = Field(description="Whether each group starts a new page.", examples=[True])
    columns: list[str] = Field(description="Printed column headings.", examples=[["Med Rec Num", "Name"]])


class ReportLine(BaseModel):
    """One printed row of a report."""

    group: str = Field(description="Group heading the row prints under (location/user, or user).", examples=["1 NEURO ICU"], max_length=80)
    cells: list[str] = Field(description="Cell texts in column order.", examples=[["B000000820", "Arden,Zion"]])


class ReportLinePage(BaseModel):
    """Keyset page of printed rows."""

    items: list[ReportLine] = Field(description="Printed rows.")
    next_cursor: str | None = Field(description="Cursor of the next page; null on the last page.", examples=[None])
