"""Medical Records Management report prompts (Activity Log, Folder/User, Current Scan Status, …)."""

from __future__ import annotations

from fastapi import APIRouter, Path, Query, status
from sqlalchemy.orm import Session

from app.api.deps import DbSession
from app.schemas.report_prompts import (
    ReportPromptKey,
    ReportPromptRunCreate,
    ReportPromptRunOut,
    ReportPromptRunPage,
)
from app.services import report_prompts_service as svc

router = APIRouter(prefix="/report-prompts", tags=["Report Prompts"])

ReportPath = Path(
    description=(
        "Report key: `activity-log` (Activity Log), `activity-by-acct` (Activity Log by Account), "
        "`folder-user` (Folder/User Report), `scan-status` (Current Scan Status), `transfer-perm` "
        "(Transfer to Permanent Storage Report), `forms-audit` (Edited and Removed Forms Audit Report), "
        "`chart-doc-error` (Chart Document Error Report), `mrm-parameters` (List Medical Records "
        "Management Parameters)."
    ),
)

_INVALID = {
    "description": (
        "Criteria rejected: required prompts empty (`detail.message` \"2 required fields are missing!\" "
        "with `detail.fields`), an unknown account / user / facility / database, or a Thru value before From."
    ),
    "content": {
        "application/json": {
            "examples": {
                "missing": {"value": {"detail": {"message": "2 required fields are missing!", "fields": ["From Date", "Thru Date"]}}},
                "account": {"value": {"detail": "Not a valid account #"}},
            }
        }
    },
}


@router.post(
    "/{report}/runs",
    response_model=ReportPromptRunOut,
    status_code=status.HTTP_201_CREATED,
    summary="Run a report from its prompt",
    description=(
        "Validates the prompt values of the report (required fields, the patient's account, users, "
        "facility, databases, From/Thru order) and records the run with its print destination and the "
        "signed-on user. `records_found` is 0 when the report selects nothing; the prompt then shows "
        "*No records found.*"
    ),
    response_description="The recorded run.",
    responses={422: _INVALID},
)
def create_run(
    body: ReportPromptRunCreate,
    report: ReportPromptKey = ReportPath,
    db: Session = DbSession,
) -> ReportPromptRunOut:
    return ReportPromptRunOut.model_validate(svc.create_run(db, report, body))


@router.get(
    "/{report}/runs",
    response_model=ReportPromptRunPage,
    summary="List runs of a report",
    description="Runs of one report, newest first, keyset-paginated on (run time, id).",
    response_description="One page of runs.",
    responses={422: {"description": "Unknown report key or malformed cursor."}},
)
def list_runs(
    report: ReportPromptKey = ReportPath,
    cursor: str | None = Query(default=None, max_length=200, description="Opaque cursor from `next_cursor`; omit for the first page."),
    limit: int = Query(default=20, ge=1, le=100, description="Runs per page (default 20, max 100)."),
    db: Session = DbSession,
) -> ReportPromptRunPage:
    return ReportPromptRunPage.model_validate(svc.list_runs(db, report, cursor, limit))
