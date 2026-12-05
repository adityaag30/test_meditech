"""Patient Class, Patient List Format, Product Line, Product Line Rule, Program and Project dictionaries."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from .abstracting_setup_data import (
    AMBDAB_LAYOUT,
    HOSPITALS,
    PATIENT_CLASS_RECORDS,
    PATIENT_CLASSES,
    PATIENT_LIST_FORMATS,
    PROGRAM_FIELD_MAP_KEYS,
    PROGRAMS,
    PROJECTS,
)

if TYPE_CHECKING:
    from .seed_dictionaries import _EntrySeeder

STANDARD_LOAD = "11/20/25 10:09"


def seed_abstracting_setup(s: _EntrySeeder) -> None:
    _seed_patient_classes(s)
    _seed_patient_list_formats(s)
    # Product lines and their rules are defined per site; none are set up yet.
    s.dictionary("product-line")
    s.dictionary("product-line-rule")
    _seed_programs(s)
    _seed_projects(s)


def _seed_patient_classes(s: _EntrySeeder) -> None:
    d = s.dictionary("patient-class")
    for mnemonic, name in PATIENT_CLASSES:
        facilities, stamp, user, attrs = PATIENT_CLASS_RECORDS[mnemonic]
        s.entry(
            d, mnemonic, name, source="Customer", facilities=facilities, attributes=attrs,
            history=[
                ("06/14/18 09:30", "new", "Main", "Mt,Meditech", {"mnemonic": mnemonic, "active": True, "name": name}),
                *[
                    ("06/14/18 09:30", "new", "Facilities", "Mt,Meditech", {"instance": [fac]})
                    for fac in facilities
                ],
                (stamp, "edit", "Main", user, {"grouping_type": attrs["grouping_type"]}),
            ],
        )


def _seed_patient_list_formats(s: _EntrySeeder) -> None:
    d = s.dictionary("patient-list-format")
    for i, (mnemonic, name, kind, public) in enumerate(PATIENT_LIST_FORMATS):
        attrs: dict[str, Any] = {"public": public, "color_scheme": "", "empty_bed_display": "", "empty_station_display": ""}
        created = f"12/11/25 {9 + i % 9:02d}:{(i * 7) % 60:02d}"
        hist: list[tuple[Any, ...]] = [
            (created, "new", "Main", "Mt,Meditech",
             {"mnemonic": mnemonic, "active": True, "name": name, "category": kind}, "MCWQBGC01EFL2"),
        ]
        if mnemonic == ".AMBDAB":
            attrs.update(AMBDAB_LAYOUT)
            hist = [
                ("12/11/25 17:58", "new", "Main", "Mt,Meditech",
                 {"mnemonic": mnemonic, "active": True, "name": name, "category": kind, "type_rank": "2"},
                 "MCWQBGC01EFL2"),
                ("12/11/25 17:58", "new", "Column", "Mt,Meditech", {"instance": ["1"]}, "MCWQBGC01EFL2"),
                ("04/28/26 16:48", "edit", "Column", "Okafor,Renata", {"instance": ["7"]}),
            ]
        s.entry(d, mnemonic, name, source="Customer", category=kind, attributes=attrs, history=hist)


def _seed_programs(s: _EntrySeeder) -> None:
    d = s.dictionary("program")
    for mnemonic, name, kind, view_only, button, (edit_src, edit_name, view_src, view_name) in PROGRAMS:
        attrs: dict[str, Any] = {
            "program_type": kind,
            "view_only": view_only,
            "button_text": button,
            "edit_page_source": edit_src,
            "edit_page_name": edit_name,
            "view_page_source": view_src,
            "view_page_name": view_name,
            "file_create_source": "",
            "file_fields_source": "",
            "sort_code_member": "",
            "field_map_exception_code_member": "",
            **{k: "" for k in PROGRAM_FIELD_MAP_KEYS},
        }
        s.entry(
            d, mnemonic, name, source="Standard", attributes=attrs,
            history=[(
                STANDARD_LOAD, "new", "Main", "Mt,Meditech",
                {"mnemonic": mnemonic, "active": True, "name": name, "source": "Standard", "program_type": kind,
                 "view_only": view_only, "button_text": button, "edit_page_name": edit_name,
                 "view_page_name": view_name, "edit_page_source": edit_src, "view_page_source": view_src},
            )],
        )


def _seed_projects(s: _EntrySeeder) -> None:
    d = s.dictionary("project")
    for mnemonic, name, cds, stamp, user, queries in PROJECTS:
        s.entry(
            d, mnemonic, name, source="Customer", facilities=HOSPITALS,
            attributes={"project_cds": cds, "queries": queries},
            history=[
                (stamp, "new", "Main", user, {"mnemonic": mnemonic, "active": True, "name": name, "project_cds": cds}),
                *[(stamp, "new", "Facilities", user, {"instance": [fac]}) for fac in HOSPITALS],
            ],
        )
