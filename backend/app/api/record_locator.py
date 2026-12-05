"""HIM Record Locator Desktop: Patient Lookup, record status, sign-out / return / request, worklists, reports."""

from __future__ import annotations

from datetime import date

from fastapi import APIRouter, Path, Query, status
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.record_locator import (
    CancelRequests,
    CancelResult,
    NewRecordRequest,
    PatientLookupMode,
    PatientMatchPage,
    PortionPage,
    ProductivityReportCriteria,
    RecordLocatorContext,
    RecordStatus,
    ReportLinePage,
    ReportRunOut,
    RequestOut,
    ReturnRequest,
    ReturnResult,
    SignedOutReportCriteria,
    SignOutRequest,
    SignOutResult,
    WorklistPage,
    WorklistSource,
)
from app.services import record_locator_reports as reports
from app.services import record_locator_service as svc

router = APIRouter(prefix="/record-locator", tags=["Record Locator"])

_NOT_FOUND = {
    "description": "The patient, portion, location, user, request or report run does not exist.",
    "content": {"application/json": {"example": {"detail": "Patient not found"}}},
}
_INVALID = {
    "description": (
        "Invalid input. Required fields left empty answer `{message, fields}` "
        "(e.g. \"3 fields need to be filled in.\" with \"Portion on SignOutBatch\" per row)."
    ),
    "content": {
        "application/json": {
            "example": {"detail": {"message": "3 fields need to be filled in.", "fields": ["Portion on SignOutBatch"] * 3}}
        }
    },
}
_CONFLICT = {
    "description": "The record changed state (already returned, request no longer pending, portion listed twice).",
    "content": {"application/json": {"example": {"detail": "A portion has already been returned."}}},
}
_MRN = Path(min_length=1, max_length=16, description="Medical record number, e.g. `B000000820`.", examples=["B000000820"])
_CURSOR = Query(default=None, max_length=400, description="Opaque `next_cursor` of the previous page; omit for the first page.")


def _ids(text: str) -> list[int]:
    return [int(x) for x in text.split(",") if x.strip().isdigit()][:50]


@router.get(
    "/context",
    response_model=RecordLocatorContext,
    summary="Record Locator session defaults",
    description="Session date, the worklist From Date default, the HIM department and the site printed on reports.",
    response_description="Defaults of the desktop and its report prompts.",
)
def get_context() -> RecordLocatorContext:
    return svc.context()


@router.get(
    "/patients",
    response_model=PatientMatchPage,
    summary="Patient Lookup",
    description=(
        "Patients for the **Patient Lookup** dialog.\n\n"
        "- `best_match` (default): demographic search. Driven by an index: the `LAST,FIRST` name prefix "
        "(`last_name` / `first_name`), else the exact `birthdate`; birth sex, middle name, phone and email "
        "add weight. Rows are weighted (last name 10, first name 8, birthdate 10, birth sex 2, middle 1, "
        "phone 5, email 5), ordered by weight, and counted as Best (25+), Probable (16–24), Possible (13–15). "
        "No name and no birthdate returns no rows.\n"
        "- `med_rec_num` / `emr_num` / `account_num`: prefix of the number in `search`.\n"
        "- `accessed`: patients of the most recently opened accounts (top 50, `search` ignored).\n\n"
        "Keyset-paginated: pass `next_cursor` back as `cursor`."
    ),
    response_description="A page of matches with the Records Found counters.",
    responses={422: _INVALID},
)
def get_patients(
    db: Session = DbSession,
    mode: PatientLookupMode = Query(default="best_match", description="Search mode (right-hand keys); default `best_match`."),
    last_name: str = Query(default="", max_length=40, description="Last Name (prefix)."),
    first_name: str = Query(default="", max_length=40, description="First Name (prefix, used with Last Name)."),
    middle_name: str = Query(default="", max_length=40, description="Middle Name (adds weight)."),
    birthdate: date | None = Query(default=None, description="Birthdate `YYYY-MM-DD` (search key without a name; adds weight)."),
    birth_sex: str = Query(default="", max_length=6, description="Birth Sex `M` / `F` (adds weight)."),
    phone: str = Query(default="", max_length=20, description="Phone Number (adds weight)."),
    email: str = Query(default="", max_length=80, description="Email (adds weight)."),
    search: str = Query(default="", max_length=20, description="Number prefix for the `med_rec_num`, `emr_num` and `account_num` modes."),
    cursor: str | None = _CURSOR,
    limit: int = Query(default=8, ge=1, le=50, description="Rows per page (default 8, max 50)."),
) -> PatientMatchPage:
    criteria = {
        "last_name": last_name, "first_name": first_name, "middle_name": middle_name, "birthdate": birthdate,
        "birth_sex": birth_sex, "phone": phone, "email": email,
    }
    return svc.lookup_patients(db, mode, criteria, search, cursor, limit)


@router.get(
    "/patients/{mrn}",
    response_model=RecordStatus,
    summary="Patient record status",
    description=(
        "The patient banner and the status of the patient's paper record: portions currently signed out, "
        "pending requests and permanent filing locations (single mode panels, Record Inquiry). Bounded by the "
        "patient (at most 200 rows per list)."
    ),
    response_description="Banner and record status.",
    responses={404: _NOT_FOUND},
)
def get_record_status(mrn: str = _MRN, db: Session = DbSession) -> RecordStatus:
    return svc.record_status(db, mrn)


@router.get(
    "/patients/{mrn}/portions",
    response_model=PortionPage,
    summary="Portion Lookup",
    description="The patient's record portions in filing order, each flagged when currently signed out. Keyset-paginated.",
    response_description="A page of portions.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def get_portions(
    mrn: str = _MRN,
    db: Session = DbSession,
    search: str = Query(default="", max_length=16, description="Prefix of the portion's account number; empty lists every portion."),
    cursor: str | None = _CURSOR,
    limit: int = Query(default=20, ge=1, le=100, description="Rows per page (default 20, max 100)."),
) -> PortionPage:
    return svc.portion_page(db, mrn, search, cursor, limit)


@router.post(
    "/signouts",
    response_model=SignOutResult,
    status_code=status.HTTP_201_CREATED,
    summary="Sign out record portions",
    description=(
        "**Sign Out Record Portions To** a location (`location_id`, a `location` dictionary entry) or a user "
        "(`user_id`), with Date Out and Comment, for one record (single mode) or many (batch). A portion "
        "already out is returned and signed out again (transferred); its pending requests are marked Filled. "
        "Empty required fields answer 422 listing each (`Portion on SignOutBatch`, …)."
    ),
    response_description="Counts of portions signed out, transferred and requests filled.",
    responses={404: _NOT_FOUND, 409: _CONFLICT, 422: _INVALID},
)
def post_signouts(body: SignOutRequest, db: Session = DbSession) -> SignOutResult:
    return svc.sign_out(db, body)


@router.post(
    "/returns",
    response_model=ReturnResult,
    summary="Return signed-out portions",
    description="Closes open sign-outs (sets the return time and user). Already returned sign-outs answer 409.",
    response_description="Number of sign-outs closed.",
    responses={404: _NOT_FOUND, 409: _CONFLICT, 422: _INVALID},
)
def post_returns(body: ReturnRequest, db: Session = DbSession) -> ReturnResult:
    return ReturnResult(returned=svc.return_portions(db, body.signout_ids))


@router.post(
    "/requests",
    response_model=RequestOut,
    status_code=status.HTTP_201_CREATED,
    summary="Request a record portion",
    description=(
        "Creates a Pending request: portion, requester, chart request reason (`chart-request-reason` entry), "
        "priority 1–9, date needed, optional deliver-to location and comment. Empty required fields answer 422."
    ),
    response_description="The new request.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def post_request(body: NewRecordRequest, db: Session = DbSession) -> RequestOut:
    return svc.create_request(db, body)


@router.post(
    "/requests/cancel",
    response_model=CancelResult,
    summary="Cancel pending requests",
    description="Cancel Req: marks pending requests Cancelled. A request that is not pending answers 409.",
    response_description="Number of requests cancelled.",
    responses={404: _NOT_FOUND, 409: _CONFLICT, 422: _INVALID},
)
def post_cancel_requests(body: CancelRequests, db: Session = DbSession) -> CancelResult:
    return CancelResult(cancelled=svc.cancel_requests(db, body.request_ids))


@router.get(
    "/worklist",
    response_model=WorklistPage,
    summary="Compile a worklist",
    description=(
        "Worklist mode **Compile**: pending requests (`requests`, by Date Needed) or portions still signed out "
        "(`signed_out`, by Date Out) inside From/Thru Date, filtered by the criteria lists (comma-separated "
        "ids; empty = all). Keyset-paginated on (date, id)."
    ),
    response_description="A page of worklist rows.",
    responses={422: _INVALID},
)
def get_worklist(
    db: Session = DbSession,
    source: WorklistSource = Query(description="Select From: `requests` or `signed_out`."),
    from_date: date = Query(description="From Date `YYYY-MM-DD` (required)."),
    thru_date: date = Query(description="Thru Date `YYYY-MM-DD` (required, not before From Date)."),
    locations: str = Query(default="", max_length=400, description="Location entry ids, comma-separated; empty = every location."),
    users: str = Query(default="", max_length=400, description="Staff user ids (requester / signed out to); empty = all."),
    reasons: str = Query(default="", max_length=400, description="Chart request reason entry ids (requests only); empty = all."),
    priorities: str = Query(default="", max_length=40, description="Priorities 1–9 (requests only); empty = all."),
    cursor: str | None = _CURSOR,
    limit: int = Query(default=25, ge=1, le=100, description="Rows per page (default 25, max 100)."),
) -> WorklistPage:
    filters = {"locations": _ids(locations), "users": _ids(users), "reasons": _ids(reasons), "priorities": _ids(priorities)}
    return svc.worklist(db, source, filters, from_date, thru_date, cursor, limit)


@router.post(
    "/reports/signed-out",
    response_model=ReportRunOut,
    status_code=status.HTTP_201_CREATED,
    summary="Run the Signed Out Records Report",
    description=(
        "Signed Out Records Report prompt → Print Destination OK. Signed Out On/Before and Page Break are "
        "required (422 listing them). Only the Preview destination produces a document (others 422)."
    ),
    response_description="The report run header.",
    responses={422: _INVALID},
)
def post_signed_out_report(body: SignedOutReportCriteria, db: Session = DbSession) -> ReportRunOut:
    run = reports.run_signed_out(db, body)
    return reports.run_out(db, run.id)


@router.post(
    "/reports/productivity",
    response_model=ReportRunOut,
    status_code=status.HTTP_201_CREATED,
    summary="Run the Record Locator Productivity Report",
    description=(
        "Record Locator Productivity Report prompt → Print Destination OK. From / Thru Date are required. "
        "Only the Preview destination produces a document (others 422)."
    ),
    response_description="The report run header.",
    responses={422: _INVALID},
)
def post_productivity_report(body: ProductivityReportCriteria, db: Session = DbSession) -> ReportRunOut:
    run = reports.run_productivity(db, body)
    return reports.run_out(db, run.id)


@router.get(
    "/reports/runs/{run_id}",
    response_model=ReportRunOut,
    summary="Report run header",
    description="Site, title, criteria line, run date and user of a Record Locator report run (the preview sheet header).",
    response_description="The report run header.",
    responses={404: _NOT_FOUND},
)
def get_report_run(run_id: int = Path(ge=1, description="Report run id.", examples=[9]), db: Session = DbSession) -> ReportRunOut:
    return reports.run_out(db, run_id)


@router.get(
    "/reports/runs/{run_id}/lines",
    response_model=ReportLinePage,
    summary="Report run printed rows",
    description=(
        "Printed rows of a run, read live: open sign-outs on/before the cut-off in the run's sort order "
        "(keyset-paginated), or one productivity line per user (bounded by the staff catalog, one page)."
    ),
    response_description="A page of printed rows.",
    responses={404: _NOT_FOUND, 422: _INVALID},
)
def get_report_lines(
    run_id: int = Path(ge=1, description="Report run id.", examples=[9]),
    db: Session = DbSession,
    cursor: str | None = _CURSOR,
    limit: int = Query(default=100, ge=1, le=200, description="Rows per page (default 100, max 200)."),
) -> ReportLinePage:
    return reports.run_lines(db, run_id, cursor, limit)
