"""Seeds the ABS parameter record and the lookup-only dictionaries its screens open. Idempotent."""

from __future__ import annotations

from typing import Any

from app.models import Dictionary
from sqlalchemy import select
from sqlalchemy.orm import Session

from .parameters_data import (
    AGE_RANGES,
    DISPOSITION_CATEGORY,
    DISPOSITIONS,
    LOCATIONS,
    LOOKUP_DICTIONARIES,
    MAIN_VALUES,
    MESSAGE_TASK_TYPES,
    PARAMETER_FACILITIES,
    QUERIES,
    QUERY_VALUES,
    REGISTRATION_TYPES,
    TASK_CATEGORIES,
    encoder_settings,
    facility_settings,
    toolbox_settings,
)
from .seed_dictionaries import _EntrySeeder

SETUP = "03/09/26 09:15"


def _dictionary(db: Session, slug: str, title: str, key: str, lookup: str) -> Dictionary:
    d = db.scalars(select(Dictionary).where(Dictionary.slug == slug)).first()
    if d is None:
        d = Dictionary(
            slug=slug, title=title, key_label=key, lookup_title=lookup, versioned=False, editable=False,
            has_facilities=False, edit_controls=None, numeric_keys=False, version_dictionary=None,
        )
        db.add(d)
        db.flush()
    return d


def _new(mnemonic: str, name: str) -> list[tuple[Any, ...]]:
    return [(SETUP, "new", "Main", "Okafor,Renata", {"mnemonic": mnemonic, "active": True, "name": name})]


def _seed_lookups(db: Session, s: _EntrySeeder) -> None:
    d = {slug: _dictionary(db, slug, *meta) for slug, meta in LOOKUP_DICTIONARIES.items()}
    for name, mnemonic in REGISTRATION_TYPES:
        s.entry(d["registration-type"], mnemonic, name, source="Customer", history=_new(mnemonic, name))
    for name, mnemonic, kind in LOCATIONS:
        s.entry(d["location"], mnemonic, name, category=kind, source="Customer", history=_new(mnemonic, name))
    for name, mnemonic in TASK_CATEGORIES:
        s.entry(d["task-category"], mnemonic, name, source="Customer", history=_new(mnemonic, name))
    for name, mnemonic, kind, created_by, source in MESSAGE_TASK_TYPES:
        s.entry(
            d["message-task-type"], mnemonic, name, category=kind, source=source,
            attributes={"created_by": created_by}, history=_new(mnemonic, name),
        )
    for text, mnemonic in QUERIES:
        s.entry(
            d["abs-query"], mnemonic, text, source="Standard", attributes={"identifier": mnemonic},
            history=[("12/13/25 14:40", "new", "Main", "Mt,Meditech", {"mnemonic": mnemonic, "active": True, "name": text})],
        )


def _history(facilities: list[str]) -> list[tuple[Any, ...]]:
    """Dictionary History of the record up to its Last Edit (06/03/26 08:38)."""
    rows: list[tuple[Any, ...]] = [
        ("12/13/25 14:40", "new", "Main", "Mt,Meditech", {}),
        ("03/11/26 11:27", "edit", "Main", "Mt,Meditech", {"utilize_subm_correction_queue": False}),
        (
            "03/17/26 16:59", "edit", "Main", "Lowell,Juniper",
            {"suppress_pre_status": True, "rank_sort_order": "A", "standard_los": "Arithmetic",
             "utilize_subm_correction_queue": False},
        ),
    ]
    rows += [("03/17/26 17:09", "new", "AgeRanges", "Lowell,Juniper", {"instance": [a], "name": n}) for a, n in AGE_RANGES]
    rows += [
        ("03/17/26 17:10", "new", "DischDispCategories", "Lowell,Juniper",
         {"instance": [d], "category": DISPOSITION_CATEGORY.get(d, "OTH")})
        for d in DISPOSITIONS
    ]
    for fac in facilities:
        values = facility_settings(fac)
        rows.append(
            ("04/15/26 14:21", "new", "Facilities", "Lowell,Juniper",
             {"instance": [fac], **{k: values[k] for k in (
                 "capture_birthweight", "use_abs_sex", "use_age_at_registration",
                 "inpatient_questionnaire", "outpatient_questionnaire", "newborn_days")}},
             "MCWQUAP01EFL2")
        )
    rows += [
        ("06/03/26 08:38", "new", "FacEchartDocuments", "Lowell,Juniper",
         {"instance": ["MCBV", e["form"]], "document": e["document"], "generate_on": e["generate_on"],
          "store_each_instance": e["store_each_instance"]},
         "MCWQUAP06EFL2")
        for e in facility_settings("MCBV")["echart_documents"]
    ]
    rows.append(("06/03/26 08:38", "edit", "Queries", "Lowell,Juniper", dict(QUERY_VALUES), "MCWQUAP06EFL2"))
    return rows


def seed_parameters(db: Session, ctx: dict[str, Any]) -> int:
    s = _EntrySeeder(db, ctx)
    _seed_lookups(db, s)
    params = _dictionary(db, "abs-parameters", "ABS Parameters", "Parameters", "ABS Parameters")
    facilities = [f for f in PARAMETER_FACILITIES if f in s.facilities]
    attributes: dict[str, Any] = {
        **MAIN_VALUES,
        **{f"query_{k}": QUERY_VALUES.get(k, "") for k in (
            "apgar_1_min", "apgar_5_min", "ventilator_days", "weight", "gestational_age", "length_of_labor",
            "delivery_date", "delivery_time", "delivery_method", "within_48_hours", "in_or_post_op", "autopsy",
            "coroner")},
        "age_ranges": AGE_RANGES,
        "disch_dispositions": [[d, DISPOSITION_CATEGORY.get(d, "OTH")] for d in DISPOSITIONS],
        "facilities": facilities,
        "facility_settings": {f: facility_settings(f) for f in facilities},
        "encoder": {f: encoder_settings(f) for f in facilities},
        "toolbox": {f: toolbox_settings(f) for f in facilities},
    }
    s.entry(params, "ABS", "ABS Parameters", source="Customer", attributes=attributes, history=_history(facilities))
    db.flush()
    return s.created
