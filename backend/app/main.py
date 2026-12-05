"""FastAPI application factory and setup."""

from __future__ import annotations

import logging
import sys
import time
from html import escape
from pathlib import Path
from typing import Awaitable, Callable

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.datetime_override import apply_datetime_override

# Start datetime's clock at the reference timestamp configured in config.yaml
# (apps.<app>.reference_current_timestamp), surfaced as settings.current_date.
apply_datetime_override(settings.current_date)

from app.api.router import api_router  # noqa: E402
from app.db.session import init_db  # noqa: E402
from app.middleware.basic_auth import basic_auth_middleware  # noqa: E402

# Configure logging to use uvicorn's logger
logger = logging.getLogger("uvicorn")

# Path to backend static files
BACKEND_ROOT = Path(__file__).parent.parent
STATIC_DIR = BACKEND_ROOT / "static"

OPENAPI_TAGS = [
    {
        "name": "Selection Files",
        "description": "Compile Selected Accounts: numbered selection files built from sort / data-field criteria "
        "(File Number lookup, load, save + compile, compiled accounts) and the Data Field lookup.",
    },
    {
        "name": "Submission Management Desktop",
        "description": "Submission Management Desktop: the worklist Home tree, the user's Patient List Criteria "
        "(save + compile) and the accounts of each list.",
    },
    {
        "name": "Abstracting Statistics",
        "description": "Abstracting Statistical Desktop: account counts by ABS status group, grouped by facility, "
        "patient class, … and by day / month / year, with drill-downs and the saved criteria.",
    },
    {
        "name": "Dictionaries",
        "description": (
            "Abstracting dictionaries (ICD Diagnosis, Hold Reason, APGAR Score, …): entry lookups "
            "with keyset paging, record view, Edit-mode save with Dictionary History, CMS System "
            "Status, and dictionary reports (criteria → print destination → preview)."
        ),
    },
    {"name": "Facilities", "description": "MIS Facility dictionary (MIS Facility Lookup)."},
    {"name": "Users", "description": "The signed-on staff member."},
    {"name": "Staff", "description": "Staff members (Person Lookup: coders, HIM users, providers)."},
    {
        "name": "Coder Capacity",
        "description": (
            "ABS Coder Capacity: add a coder's capacity record, list a date range's current and "
            "override capacities, save per-day Override Capacities, and Recalculate Capacity."
        ),
    },
    {
        "name": "ABS Conversion",
        "description": "ABS Conversion Desktop and Initialize: conversion volumes (Home list, Volume "
        "Lookup, Summary), Load File save and volume initialization.",
    },
    {
        "name": "ABS Dictionary Mass Edit",
        "description": "ABS Dictionary Mass Edit Routine: one screen edit applied to many Patient Class "
        "entries, with a Dictionary History row per changed entry.",
    },
    {
        "name": "Accounts",
        "description": "Patients' accounts: Account Lookup (keyset paging by name, account, MRN, birthdate, "
        "accessed), the account with its patient (banner, Reg Info), and access stamps.",
    },
    {"name": "Coder Desktop", "description": "Abstracting Coder Desktop home view (worklist tree)."},
    {
        "name": "Record Locator",
        "description": (
            "HIM Record Locator Desktop: Patient Lookup, record status, sign-out / return / request of paper "
            "record portions, worklists and the Signed Out Records / Productivity reports."
        ),
    },
    {
        "name": "Abstracts",
        "description": "An account's abstract on the Abstracting Coder Desktop (diagnoses, HCPCS/CPTs, providers, "
        "projects, special studies), Check Abstract, and ABS Inquiries transactions and coding tasks.",
    },
    {
        "name": "Registration Management",
        "description": "Registration Management desktop: Account Lookup by every search mode (account, MRN, "
        "EMR, name, phone, policy, birthdate, email, accessed), the account's visit data (guarantor, "
        "insurance, registration type history, FPOC questionnaire) and the home worklist tree.",
    },
    {
        "name": "Main Menu",
        "description": "Main Menu: launch log behind the Recent / Frequent lists and the last-used item, "
        "the HIM Department Lookup, and the session prompt (facility, HIM department, time zone).",
    },
    {
        "name": "Parameters",
        "description": "ABS parameter record behind ABS Parameters, ABS Toolbox Parameters and Other Vendor "
        "Encoder Parameters (per-facility settings; saves write Dictionary History).",
    },
    {
        "name": "Grouper Updates",
        "description": "Load ABS DRG Update File (WEB grouper versions, load steps) and Grouper Load Status "
        "(loads of a version with per-dictionary progress).",
    },
    {
        "name": "Abstracting System Status",
        "description": "Abstracting background jobs of a facility: midnight run, charge compile, submission "
        "files, and daily / monthly / yearly / capacity statistics.",
    },
    {
        "name": "Test Patients",
        "description": "Enter/Edit Test Patient Data: test cases, their diagnoses and procedures, and the DRG "
        "each Medicare grouper assigns (Calculate DRG).",
    },
    {
        "name": "Report Prompts",
        "description": "Medical Records Management report prompts (Activity Log, Activity Log by Account, "
        "Folder/User, Current Scan Status, Transfer to Permanent Storage, Edited and Removed Forms Audit, "
        "Chart Document Error, List MRM Parameters): criteria validation and the runs sent to a print destination.",
    },
    {
        "name": "CC Exclusions",
        "description": "View Complication/Comorbidity Exclusion: CC check of a secondary diagnosis against a "
        "principal diagnosis, and the exclusion report.",
    },
    {
        "name": "GEMs",
        "description": "General Equivalency Mappings between ICD-9-CM and ICD-10: versions with GEMs files, "
        "source codes, a code's mappings, and the GEMs report.",
    },
    {"name": "health", "description": "Liveness probe."},
    {"name": "status", "description": "Service status."},
]

def create_app() -> FastAPI:
    """Instantiate and configure the FastAPI application."""

    init_db()

    api_prefix = settings.api_prefix.rstrip("/")

    app = FastAPI(
        title=settings.project_name,
        version="0.1.0",
        description=f"{escape(settings.project_name)} application API.",
        openapi_tags=OPENAPI_TAGS,
        openapi_url=f"{api_prefix}/openapi.json",
        docs_url=None,  # Custom route below with local assets
        redoc_url=None,  # Custom route below with local assets
    )

    # Request logging middleware
    @app.middleware("http")
    async def log_requests(
        request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        start_time = time.time()

        # Log incoming request
        print(f"INFO:\t{request.method} {request.url.path}", file=sys.stderr)
        sys.stderr.flush()

        # Process request
        response = await call_next(request)

        # Log response
        process_time = time.time() - start_time
        print(
            f"INFO:\t{request.method} {request.url.path} - "
            f"Status: {response.status_code} - "
            f"Time: {process_time:.3f}s",
            file=sys.stderr
        )
        sys.stderr.flush()

        return response

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allow_origins,
        allow_methods=["*"],
        allow_headers=["*"],
        allow_credentials=True,
    )

    app.middleware("http")(basic_auth_middleware)

    @app.get("/health", tags=["health"])
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get(f"{api_prefix}/docs", include_in_schema=False)
    async def swagger_ui_html() -> HTMLResponse:
        """Serve Swagger UI with local assets (works offline)."""
        return HTMLResponse(
            f"""
<!DOCTYPE html>
<html>
<head>
    <title>{escape(settings.project_name)} - Swagger UI</title>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="stylesheet" type="text/css" href="/static/swagger-ui/swagger-ui.css">
    <link rel="stylesheet" type="text/css" href="/static/fonts/fonts.css">
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="/static/swagger-ui/swagger-ui-bundle.js"></script>
    <script>
        window.onload = function() {{
            SwaggerUIBundle({{
                url: "{api_prefix}/openapi.json",
                dom_id: '#swagger-ui',
                presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset],
                layout: "BaseLayout"
            }});
        }};
    </script>
</body>
</html>
            """.strip()
        )

    @app.get(f"{api_prefix}/redoc", include_in_schema=False)
    async def redoc_html() -> HTMLResponse:
        """Serve ReDoc with local assets (works offline)."""
        return HTMLResponse(
            f"""
<!DOCTYPE html>
<html>
<head>
    <title>{escape(settings.project_name)} - ReDoc</title>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="stylesheet" type="text/css" href="/static/fonts/fonts.css">
    <style>body {{ margin: 0; padding: 0; }}</style>
</head>
<body>
    <redoc spec-url="{api_prefix}/openapi.json"></redoc>
    <script src="/static/redoc/redoc.standalone.js"></script>
</body>
</html>
            """.strip()
        )

    app.include_router(api_router, prefix=settings.api_prefix)

    # Mount static files for API docs (Swagger UI, ReDoc, fonts) - works offline
    if STATIC_DIR.exists():
        app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

    return app


app = create_app()


# ── GENERATED by scaler_rl_env_generator (multi-rl suite mode) — hub contract, shared by every suite ──
from app.api import webhook as _hub_webhook  # noqa: E402
from app.services.hub_sync import start_hub_registration as _start_hub_registration  # noqa: E402

app.include_router(_hub_webhook.router, prefix="/api")
_start_hub_registration()
