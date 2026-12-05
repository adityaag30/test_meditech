"""ABS parameter record: one `abs-parameters` dictionary entry read and saved by three screens.

Values live in the entry's `attributes`; Main and Queries settings are flat keys (so the shared
Dictionary History "Current" view reads them), lists and per-facility values are nested. A save
writes one history row per changed record section — instance sections (age ranges, facility
lists, encoder rows) one row per changed instance, `changed_fields.instance` naming it.
"""

from __future__ import annotations

from collections.abc import Iterable
from datetime import datetime
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Dictionary, DictionaryEntry, DictionaryEntryHistory, Facility
from app.schemas.parameters import (
    AbsParametersUpdate,
    EncoderFacility,
    FacilitySettings,
    MainParameters,
    QueryParameters,
    ToolboxFacility,
)
from app.services.dictionary_service import get_dictionary, get_entry, utcnow
from app.services.reference_service import current_user

SLUG = "abs-parameters"
ENTRY = "ABS"
QUERY_PREFIX = "query_"

MAIN_FIELDS = list(MainParameters.model_fields)
QUERY_FIELDS = list(QueryParameters.model_fields)
FACILITY_SCALARS = [
    "capture_birthweight", "use_abs_sex", "use_age_at_registration",
    "inpatient_questionnaire", "outpatient_questionnaire", "newborn_days",
]
# Coded list of a facility → (history record, lookup dictionary).
FACILITY_LISTS: dict[str, tuple[str, str]] = {
    "include_reg_types": ("FacIncludeRegTypes", "registration-type"),
    "exclude_locations": ("FacExcludeLocations", "location"),
    "newborn_reg_types": ("FacNewbornRegTypes", "registration-type"),
    "restrict_patient_classes": ("FacRestrictPtClasses", "patient-class"),
    "collection_note_categories": ("BarCollectionNotesCats", "task-category"),
    "task_types": ("CorrTaskTypes", "message-task-type"),
    "provider_query_forms": ("CorrQueryForms", "message-task-type"),
}

Instances = dict[tuple[str, ...], dict[str, Any]]


def _load(db: Session) -> tuple[Dictionary, DictionaryEntry]:
    dictionary = get_dictionary(db, SLUG)
    return dictionary, get_entry(db, dictionary, "", ENTRY)


def _main(attrs: dict[str, Any]) -> dict[str, Any]:
    return MainParameters.model_validate({k: attrs[k] for k in MAIN_FIELDS if k in attrs}).model_dump(mode="json")


def _queries(attrs: dict[str, Any]) -> dict[str, Any]:
    return {k: attrs.get(QUERY_PREFIX + k, "") for k in QUERY_FIELDS}


def _codes(attrs: dict[str, Any]) -> dict[str, set[str]]:
    """Every coded value of the record, by lookup dictionary."""
    found: dict[str, set[str]] = {}

    def add(slug: str, values: Iterable[str]) -> None:
        found.setdefault(slug, set()).update(v for v in values if v)

    add("abs-query", (attrs.get(QUERY_PREFIX + k, "") for k in QUERY_FIELDS))
    for fac in (attrs.get("facility_settings") or {}).values():
        for key, (_, slug) in FACILITY_LISTS.items():
            add(slug, fac.get(key, []))
        add("abs-financial-class", (r["fin_class"] for r in fac.get("late_edit_fin_classes", [])))
    for enc in (attrs.get("encoder") or {}).values():
        for pc in enc.get("patient_classes", []):
            add("patient-class", [pc["patient_class"]])
            add("field-map-type", (d.get("field_map_type", "") for d in pc.get("dates", [])))
        for d in enc.get("override_dates", []):
            add("financial-class", d.get("fin_classes", []))
            add("field-map-type", [d.get("field_map_type", "")])
    for tb in (attrs.get("toolbox") or {}).values():
        add("patient-class", tb.get("exclude_patient_classes", []))
        add("location", tb.get("stats_excluded_locations", []))
        add("location", (r["location"] for r in tb.get("profee_locations", [])))
    return found


def _names(db: Session, codes: dict[str, set[str]]) -> dict[str, dict[str, str]]:
    """Batch-resolves coded values to entry names (one query per lookup dictionary)."""
    names: dict[str, dict[str, str]] = {}
    for slug, values in codes.items():
        if not values:
            continue
        stmt = (
            select(DictionaryEntry.mnemonic, DictionaryEntry.name)
            .join(Dictionary, Dictionary.id == DictionaryEntry.dictionary_id)
            .where(Dictionary.slug == slug, DictionaryEntry.version == "", DictionaryEntry.mnemonic.in_(values))
        )
        names[slug] = {m: n for m, n in db.execute(stmt).all()}
    return names


def get_parameters(db: Session) -> dict[str, Any]:
    _, entry = _load(db)
    attrs: dict[str, Any] = entry.attributes or {}
    order: list[str] = attrs.get("facilities", [])
    facs = {f.mnemonic: f.name for f in db.scalars(select(Facility).where(Facility.mnemonic.in_(order)))}
    return {
        "last_edited_at": entry.last_edited_at,
        "main": _main(attrs),
        "age_ranges": [{"lower_age_limit": a, "name": n} for a, n in attrs.get("age_ranges", [])],
        "disch_dispositions": [{"disposition": d, "category": c} for d, c in attrs.get("disch_dispositions", [])],
        "queries": _queries(attrs),
        "facilities": [{"mnemonic": m, "name": facs[m]} for m in order if m in facs],
        "facility_settings": {
            m: FacilitySettings.model_validate(v).model_dump(mode="json")
            for m, v in (attrs.get("facility_settings") or {}).items()
        },
        "encoder": {
            m: EncoderFacility.model_validate(v).model_dump(mode="json") for m, v in (attrs.get("encoder") or {}).items()
        },
        "toolbox": {
            m: ToolboxFacility.model_validate(v).model_dump(mode="json") for m, v in (attrs.get("toolbox") or {}).items()
        },
        "names": _names(db, _codes(attrs)),
    }


# ---------------------------------------------------------------- validation


def _invalid(detail: str) -> HTTPException:
    return HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail)


def _no_duplicates(values: Iterable[Any], label: str) -> None:
    seen: set[Any] = set()
    for v in values:
        if v in seen:
            raise _invalid(f"Duplicate Entry: {label} {v}")
        seen.add(v)


def _check_codes(db: Session, attrs: dict[str, Any]) -> None:
    names = _names(db, _codes(attrs))
    for slug, values in _codes(attrs).items():
        missing = sorted(values - set(names.get(slug, {})))
        if missing:
            raise _invalid(f"{', '.join(missing)} not found in the {slug.replace('-', ' ')} dictionary")


def _validate(body: AbsParametersUpdate, facilities: list[str]) -> None:
    if body.age_ranges is not None:
        _no_duplicates((a.lower_age_limit for a in body.age_ranges), "Lower Age Limit")
    if body.disch_dispositions is not None:
        _no_duplicates((d.disposition for d in body.disch_dispositions), "Discharge Disposition")
    for fac, settings in (body.facility_settings or {}).items():
        if fac not in facilities:
            raise _invalid(f"Facility {fac} is not on the parameters' Facility list")
        for key in FACILITY_LISTS:
            _no_duplicates(getattr(settings, key), key.replace("_", " "))
        _no_duplicates((d.form for d in settings.echart_documents), "Form")
        _no_duplicates((r.fin_class for r in settings.late_edit_fin_classes), "ABS Financial Class")
    for fac, enc in (body.encoder or {}).items():
        if fac not in facilities:
            raise _invalid(f"Facility {fac} is not on the parameters' Facility list")
        _no_duplicates((p.patient_class for p in enc.patient_classes), "Patient Class")
        _no_duplicates((d.effective_date for d in enc.override_dates), "Effective Date")
        for pc in enc.patient_classes:
            _no_duplicates((d.effective_date for d in pc.dates), "Effective Date")
            _no_duplicates((g.grouping_type for g in pc.grouping_types), "Grouping Type")


# ---------------------------------------------------------------- history


def _diff_instances(record: str, old: Instances, new: Instances) -> list[tuple[str, str, dict[str, Any]]]:
    """(action, record, changed_fields) per added, changed or removed instance, in new-list order."""
    rows: list[tuple[str, str, dict[str, Any]]] = []
    for key, values in new.items():
        before = old.get(key)
        if before is None:
            rows.append(("new", record, {"instance": list(key), **values}))
        else:
            changed = {k: v for k, v in values.items() if before.get(k) != v}
            if changed:
                rows.append(("edit", record, {"instance": list(key), **changed}))
    for key, values in old.items():
        if key not in new:
            rows.append(("edit", record, {"instance": list(key), **{k: None for k in values}}))
    return rows


def _facility_instances(fac: str, settings: dict[str, Any]) -> dict[str, Instances]:
    out: dict[str, Instances] = {"Facilities": {(fac,): {k: settings.get(k) for k in FACILITY_SCALARS}}}
    for key, (record, _) in FACILITY_LISTS.items():
        out.setdefault(record, {}).update({(fac, code): {} for code in settings.get(key, [])})
    out["FacEchartDocuments"] = {
        (fac, d["form"]): {
            "document": d["document"], "generate_on": d["generate_on"], "store_each_instance": d["store_each_instance"],
        }
        for d in settings.get("echart_documents", [])
    }
    out["BarLateEditFinClasses"] = {
        (fac, r["fin_class"]): {"unfinalize": r.get("unfinalize")} for r in settings.get("late_edit_fin_classes", [])
    }
    return out


def _date_values(d: dict[str, Any], override: bool) -> dict[str, Any]:
    values: dict[str, Any] = {
        "groupers": [[g["num"], g["grouper"], g["payer"]] for g in d.get("groupers", [])],
        "field_map_type": d.get("field_map_type", ""),
        "disch_disp_map": d.get("disch_disp_map", ""),
    }
    if override:
        values["fin_classes"] = list(d.get("fin_classes", []))
    return values


def _encoder_instances(fac: str, enc: dict[str, Any]) -> dict[str, Instances]:
    out: dict[str, Instances] = {
        "EncoderFacilities": {(fac,): {"interactive_encoder": enc.get("interactive_encoder", "")}},
        "OvEncoder": {},
        "OvEncoderFacilities": {},
        "OvEncoderOverGrpr": {
            (fac, d["effective_date"]): _date_values(d, True) for d in enc.get("override_dates", [])
        },
    }
    for pc in enc.get("patient_classes", []):
        code = pc["patient_class"]
        for g in pc.get("grouping_types", []):
            out["OvEncoder"][(fac, code, g["grouping_type"])] = {
                "grouping_source": g.get("grouping_source", ""),
                "effective_date": g.get("effective_date"),
                "add_to_eff_dates": g.get("add_to_eff_dates", False),
            }
        for d in pc.get("dates", []):
            out["OvEncoderFacilities"][(fac, code, d["effective_date"])] = _date_values(d, False)
    return out


def _section_rows(old: dict[str, Instances], new: dict[str, Instances]) -> list[tuple[str, str, dict[str, Any]]]:
    rows: list[tuple[str, str, dict[str, Any]]] = []
    for record in new:
        rows += _diff_instances(record, old.get(record, {}), new[record])
    return rows


def _flat_row(record: str, old: dict[str, Any], new: dict[str, Any]) -> list[tuple[str, str, dict[str, Any]]]:
    changed = {k: v for k, v in new.items() if old.get(k) != v}
    return [("edit", record, changed)] if changed else []


# ---------------------------------------------------------------- save


def update_parameters(db: Session, body: AbsParametersUpdate) -> dict[str, Any]:
    """Edit-mode Save: the record change and its history rows commit as one transaction."""
    _, entry = _load(db)
    attrs: dict[str, Any] = dict(entry.attributes or {})
    facilities: list[str] = attrs.get("facilities", [])
    _validate(body, facilities)
    rows: list[tuple[str, str, dict[str, Any]]] = []
    new_attrs = dict(attrs)

    if body.main is not None:
        main = body.main.model_dump(mode="json")
        rows += _flat_row("Main", _main(attrs), main)
        new_attrs.update(main)
    if body.queries is not None:
        queries = body.queries.model_dump(mode="json")
        rows += _flat_row("Queries", _queries(attrs), queries)
        new_attrs.update({QUERY_PREFIX + k: v for k, v in queries.items()})
    if body.age_ranges is not None:
        new_ages = [[a.lower_age_limit, a.name] for a in body.age_ranges]
        rows += _diff_instances(
            "AgeRanges",
            {(a,): {"name": n} for a, n in attrs.get("age_ranges", [])},
            {(a,): {"name": n} for a, n in new_ages},
        )
        new_attrs["age_ranges"] = new_ages
    if body.disch_dispositions is not None:
        new_disp = [[d.disposition, d.category] for d in body.disch_dispositions]
        rows += _diff_instances(
            "DischDispCategories",
            {(d,): {"category": c} for d, c in attrs.get("disch_dispositions", [])},
            {(d,): {"category": c} for d, c in new_disp},
        )
        new_attrs["disch_dispositions"] = new_disp
    if body.facility_settings:
        merged = dict(attrs.get("facility_settings") or {})
        for fac, settings in body.facility_settings.items():
            value = settings.model_dump(mode="json")
            rows += _section_rows(_facility_instances(fac, merged.get(fac, {})), _facility_instances(fac, value))
            merged[fac] = value
        new_attrs["facility_settings"] = merged
    if body.encoder:
        merged_enc = dict(attrs.get("encoder") or {})
        for fac, enc in body.encoder.items():
            value = enc.model_dump(mode="json")
            rows += _section_rows(_encoder_instances(fac, merged_enc.get(fac, {})), _encoder_instances(fac, value))
            merged_enc[fac] = value
        new_attrs["encoder"] = merged_enc

    _check_codes(db, new_attrs)
    if not rows:
        return get_parameters(db)
    user = current_user(db)
    now: datetime = utcnow()
    try:
        entry.attributes = new_attrs
        entry.last_edited_at = now
        entry.updated_at = now
        for action, record, changed in rows:
            db.add(
                DictionaryEntryHistory(
                    entry_id=entry.id, occurred_at=now, action=action, record=record,
                    user_id=user.id, client=user.default_device, changed_fields=changed,
                )
            )
        db.commit()
    except Exception:
        db.rollback()
        raise
    return get_parameters(db)
