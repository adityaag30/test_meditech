"""ABS Access and ABS Coder Capacity dictionaries (coder desktop access profiles, coder capacities)."""

from __future__ import annotations

from datetime import date, datetime, time, timedelta
from typing import TYPE_CHECKING, Any

from app.models import CoderCapacityOverride
from sqlalchemy import select

from .abstracting_setup_data import PATIENT_CLASS_NAMES, PROGRAMS

if TYPE_CHECKING:
    from .seed_dictionaries import _EntrySeeder

# Coding queues of the Submission Desktop worklist tab (worklist, label, patient list format).
CODING_QUEUES = [
    "Coding Inpatient Queue",
    "Coding Newborn Queue",
    "Coding Observation Queue",
    "Coding ED Queue",
    "Coding SDC Queue",
    "Coding Outpatient Queue",
    "Coding Recurring Queue",
]
STATISTICAL_WORKLISTS = [
    "Manual List",
    "Patient List Criteria",
    "Recently Accessed",
    "Saved Worklist",
    "Selection File",
    "Check Errors List",
]
APPLICATIONS = ["Authorization and Referral Management", "Cost Estimate", "Patient Accounting", "Registration"]


def _desktop(prefix: str, *, single: str, suppress: bool, display: str, gem: bool, eapg: bool) -> dict[str, Any]:
    """General sub-tab settings of the Submission (`sub_`) or Statistical (`stat_`) Desktop."""
    attrs: dict[str, Any] = {
        f"{prefix}default_management_mode": "Home",
        f"{prefix}default_single_mode_function": single,
        f"{prefix}suppress_selection_worklist_files": suppress,
        f"{prefix}display": display,
        f"{prefix}automated_gem_mapping": gem,
        f"{prefix}display_gem_scenario": True,
    }
    if eapg:
        attrs.update(
            {
                f"{prefix}collapse_hcpcs_modifier": False,
                f"{prefix}collapse_line_item_reimbursement": False,
                f"{prefix}collapse_visit_reimbursement": False,
                f"{prefix}worklist_user": True,
                f"{prefix}limit_echart_access": None,
            }
        )
    return attrs


def _access_attributes(
    *, allow_edits: bool, apps: list[str], patient_classes: list[str], facilities: list[list[str]],
    body_buttons: list[list[str]], sub_groups: list[str], stat_groups: list[str], stat_format: str,
    restricted: list[str] | None = None,
) -> dict[str, Any]:
    return {
        "allow_edits_converted": allow_edits,
        "override_drg_source_location": "",
        "allow_access_transferred_days": None,
        "restricted_projects": restricted or [],
        "include_collection_notes": bool(apps),
        "collection_note_apps": apps,
        "patient_classes": patient_classes,
        "patient_class_facilities": facilities,
        "body_buttons": body_buttons,
        "starting_frequency": "",
        "starting_mode": "",
        "starting_function": "",
        "starting_category": "",
        "starting_primary_sort": "",
        "restrict_facilities": [],
        **_desktop("sub_", single="Summary", suppress=False, display="All Selection Worklist Files", gem=False, eapg=True),
        "sub_worklist_groups": [[g, "Yes"] for g in sub_groups],
        "sub_worklists": [[q, q, ""] for q in CODING_QUEUES],
        "sub_default_worklist": "",
        "sub_default_patient_list_format": "",
        "sub_collapse_checkmarked": "Visited",
        **_desktop("stat_", single="Abs Inquiries", suppress=True, display="", gem=True, eapg=False),
        "stat_worklist_groups": [[g, "Yes"] for g in stat_groups],
        "stat_worklists": [[w, w, ""] for w in STATISTICAL_WORKLISTS],
        "stat_default_worklist": "",
        "stat_default_patient_list_format": stat_format,
        "stat_collapse_checkmarked": "Visited",
    }


# Body buttons are Program Dictionary programs (ALL CODE = "Diagnosis, Procedure, HCPCS and Status").
ALL_CODES = next(p[1] for p in PROGRAMS if p[0] == "ALL CODE")
# Patient Class Dictionary names (the restrictions name the classes, as the product shows them).
AMB, CLIENT, ER, IN, OUT = (PATIENT_CLASS_NAMES[m] for m in ("AMB", "CLIENT", "ER", "IN", "OUT"))
CLINIC_CLASSES = [AMB, CLIENT, ER]

# (mnemonic, name, last edit, user, attributes)
ACCESS_PROFILES: list[tuple[str, str, str, str, dict[str, Any]]] = [
    (
        "DIVEST.COD", "Divestiture Coding Access", "07/14/26 13:53", "Background Daemon",
        _access_attributes(
            allow_edits=False, apps=["Registration"], patient_classes=CLINIC_CLASSES,
            facilities=[
                [AMB, "MCCHAMB", "Marlowe Coast Cypress Hollow Clinics", "View All", "6"],
                [AMB, "MCHLAMB", "Marlowe Coast Harborline Clinics", "View All", "6"],
                [CLIENT, "MCCHAMB", "Marlowe Coast Cypress Hollow Clinics", "View All", "4"],
                [ER, "MCBV", "Marlowe Coast Bayview Hospital", "View All", "6"],
                [ER, "MCCH", "Marlowe Coast Cypress Hollow Hospital", "View All", "6"],
            ],
            body_buttons=[
                [AMB, ALL_CODES, "All Codes", "View"],
                [CLIENT, ALL_CODES, "All Codes", "View"],
                [ER, ALL_CODES, "All Codes", "View"],
            ],
            sub_groups=["Daily Worklists", "General Worklists", "My Saved Worklists"],
            stat_groups=["General Worklists", "Daily Worklists", "My Saved Worklists"],
            stat_format="ABS Visit Data",
        ),
    ),
    (
        "FULL", "FULL (Corporate Users Access)", "02/18/26 09:42", "Okafor,Renata",
        _access_attributes(
            allow_edits=True, apps=APPLICATIONS, patient_classes=[], facilities=[], body_buttons=[],
            sub_groups=["Daily Worklists", "General Worklists", "My Saved Worklists"],
            stat_groups=["General Worklists", "Daily Worklists", "My Saved Worklists"], stat_format="ABS Visit Data",
        ),
    ),
    (
        "Z.CODER", "MCH Coder", "11/04/25 15:26", "Thibault,Marisol",
        _access_attributes(
            allow_edits=False, apps=["Patient Accounting", "Registration"], patient_classes=[IN, "Outpatients"],
            facilities=[
                [IN, "MCBV", "Marlowe Coast Bayview Hospital", "Edit All", "6"],
                [IN, "MCHL", "Marlowe Coast Harborline Hospital", "Edit All", "6"],
                [OUT, "MCBV", "Marlowe Coast Bayview Hospital", "Edit All", "5"],
            ],
            body_buttons=[[IN, ALL_CODES, "All Codes", "Edit"], [OUT, ALL_CODES, "All Codes", "Edit"]],
            sub_groups=["Daily Worklists", "My Saved Worklists"], stat_groups=["Daily Worklists"], stat_format="",
            restricted=["Divestiture Review"],
        ),
    ),
    (
        "Z.FULL", "MCH Full", "11/04/25 15:31", "Thibault,Marisol",
        _access_attributes(
            allow_edits=True, apps=APPLICATIONS, patient_classes=[], facilities=[], body_buttons=[],
            sub_groups=["Daily Worklists", "General Worklists", "My Saved Worklists"],
            stat_groups=["General Worklists", "Daily Worklists"], stat_format="ABS Visit Data",
        ),
    ),
    (
        "Z.VIEW", "MCH View", "11/04/25 15:35", "Thibault,Marisol",
        _access_attributes(
            allow_edits=False, apps=[], patient_classes=[IN],
            facilities=[[IN, "MCBV", "Marlowe Coast Bayview Hospital", "View All", "6"]],
            body_buttons=[[IN, ALL_CODES, "All Codes", "View"]],
            sub_groups=["General Worklists"], stat_groups=["General Worklists"], stat_format="",
        ),
    ),
    (
        "1MCP.FULL", "MCP AMB Coding Full", "05/22/26 10:07", "Okafor,Renata",
        _access_attributes(
            allow_edits=False, apps=["Registration"], patient_classes=[AMB],
            facilities=[[AMB, "MCCHAMB", "Marlowe Coast Cypress Hollow Clinics", "Edit All", "6"]],
            body_buttons=[[AMB, ALL_CODES, "All Codes", "Edit"]],
            sub_groups=["Daily Worklists", "General Worklists"], stat_groups=["Daily Worklists"], stat_format="",
        ),
    ),
    (
        "1MCP.VIEW", "MCP AMB Coding View", "05/22/26 10:11", "Okafor,Renata",
        _access_attributes(
            allow_edits=False, apps=[], patient_classes=[AMB],
            facilities=[[AMB, "MCHLAMB", "Marlowe Coast Harborline Clinics", "View All", "6"]],
            body_buttons=[[AMB, ALL_CODES, "All Codes", "View"]],
            sub_groups=["General Worklists"], stat_groups=["General Worklists"], stat_format="",
        ),
    ),
]

# Coder capacities: (staff name, created, capacities [YYYYMMDD, Sun … Sat], overrides [(day, capacity)]).
CODER_CAPACITIES: list[tuple[str, str, list[list[str]], list[tuple[date, int]]]] = [
    (
        "Bramwell,Hollis", "08/01/26 20:39",
        [["20260831", "2", "8", "8", "8", "8", "6", ""]],
        [(date(2026, 8, 24), 3)],
    ),
    (
        "Okafor,Renata", "01/05/25 08:12",
        [["20250105", "", "10", "10", "10", "10", "8", ""], ["20260104", "", "12", "12", "12", "12", "10", ""]],
        [(date(2026, 7, 2), 6), (date(2026, 7, 3), 0), (date(2026, 8, 14), 6)],
    ),
    (
        "Thibault,Marisol", "06/01/25 07:55",
        [["20250601", "2", "9", "9", "9", "9", "9", "2"]],
        [(date(2026, 5, 22), 4)],
    ),
    (
        "Pemberton,Delia", "11/02/25 09:30",
        [["20251102", "", "7", "7", "7", "7", "7", ""], ["20260712", "", "8", "8", "8", "8", "6", ""]],
        [(date(2026, 8, 21), 4), (date(2026, 9, 7), 0)],
    ),
    (
        "Vance,Cormac", "02/01/26 11:18",
        [["20260201", "3", "11", "11", "11", "11", "9", "3"]],
        [],
    ),
]


def seed_access_capacity(s: _EntrySeeder) -> None:
    access = s.dictionary("access")
    for mnemonic, name, stamp, user, attrs in ACCESS_PROFILES:
        s.entry(
            access, mnemonic, name, source="Customer", attributes=attrs,
            history=[(stamp, "new", "Main", user, {"mnemonic": mnemonic, "active": True, "name": name})],
        )

    capacity = s.dictionary("coder-capacity")
    for user_name, created, rows, overrides in CODER_CAPACITIES:
        coder = s.users[user_name]
        entry = s.entry(
            capacity, coder.mnemonic, coder.name, source="Customer", attributes={"capacities": rows},
            history=[
                (created, "new", "Main", "Okafor,Renata", {"mnemonic": coder.mnemonic, "active": True, "name": coder.name}),
                (created, "edit", "Main", "Okafor,Renata", {"capacities": rows}),
            ],
        )
        for day, value in overrides:
            found = s.db.scalars(
                select(CoderCapacityOverride).where(
                    CoderCapacityOverride.coder_id == coder.id, CoderCapacityOverride.day == day
                )
            ).first()
            if found is None:
                # Overrides are keyed in about ten days ahead of the day they apply to.
                keyed = max(entry.created_at, datetime.combine(day - timedelta(days=10), time(14, 0)))
                s.db.add(
                    CoderCapacityOverride(
                        coder_id=coder.id, day=day, override_capacity=value,
                        created_at=keyed, updated_at=keyed,
                    )
                )
