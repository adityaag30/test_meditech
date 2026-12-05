"""Field Map Type, Field Map, MIS Patient Problem, Color Scheme and ABS Form dictionaries."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from .dictionary_data import ACUTE_FACILITIES, FACILITIES
from .interface_data import ABS_FORMS, COLOR_SCHEMES, FIELD_MAP_TYPES, FIELD_MAPS, PATIENT_PROBLEMS

if TYPE_CHECKING:
    from .seed_dictionaries import _EntrySeeder

STANDARD_LOAD = "11/20/25 10:10"


def seed_interface_dictionaries(s: _EntrySeeder) -> None:
    _seed_field_map_types(s)
    _seed_field_maps(s)
    _seed_color_schemes(s)
    _seed_forms(s)


def _seed_field_map_types(s: _EntrySeeder) -> None:
    d = s.dictionary("field-map-type")
    for mnemonic, name, multiple in FIELD_MAP_TYPES:
        main = {"mnemonic": mnemonic, "active": True, "name": name, "allow_multiple_maps": multiple, "source": "Standard"}
        s.entry(
            d, mnemonic, name, attributes={"allow_multiple_maps": multiple},
            history=[(STANDARD_LOAD, "new", "Main", "Mt,Meditech", main)],
        )


def _seed_field_maps(s: _EntrySeeder) -> None:
    problems = s.dictionary("patient-problem")
    for mnemonic, name in PATIENT_PROBLEMS:
        s.entry(
            problems, mnemonic, name,
            history=[(STANDARD_LOAD, "new", "Main", "Mt,Meditech", {"mnemonic": mnemonic, "active": True, "name": name})],
        )
    d = s.dictionary("field-map")
    for mnemonic, name, from_dictionary, types, values, created, user in FIELD_MAPS:
        attrs: dict[str, Any] = {
            "allow_reverse_map": False,
            "from_dictionary": from_dictionary,
            "to_dictionary": "",
            "maximum_length": "",
            "types": [[t] for t in types],
            "values": values,
            "ranges": [],
            "for_other_data_values": "Use Default Value",
            "other_data_default_value": "",
            "no_data_value_use": "",
        }
        main = {
            "mnemonic": mnemonic, "active": True, "name": name, "allow_reverse_map": False,
            "from_dictionary": from_dictionary, "types": attrs["types"], "values": values,
        }
        s.entry(d, mnemonic, name, source="Customer", attributes=attrs, history=[(created, "new", "Main", user, main)])


def _seed_color_schemes(s: _EntrySeeder) -> None:
    d = s.dictionary("color-scheme")
    for mnemonic, name, kind, fields, rules, edited in COLOR_SCHEMES:
        main = {"mnemonic": mnemonic, "active": True, "name": name, "source": "Customer", "category": kind}
        standard = edited.startswith(STANDARD_LOAD[:8])
        history: list[tuple[Any, ...]] = [(edited if standard else STANDARD_LOAD, "new", "Main", "Mt,Meditech", main)]
        if not standard:
            history.append((edited, "edit", "Fields", "Thibault,Marisol", {"fields": fields}))
        s.entry(
            d, mnemonic, name, source="Customer", category=kind,
            attributes={"fields": fields, "rules": rules}, history=history,
        )


def _seed_forms(s: _EntrySeeder) -> None:
    d = s.dictionary("form")
    names = {mnemonic: name for mnemonic, name, _dept, _prefix in FACILITIES}
    # The Facility grid lists the forms' facilities in name order.
    facilities = sorted(ACUTE_FACILITIES, key=lambda m: names[m])
    for mnemonic, name, edited in ABS_FORMS:
        history: list[tuple[Any, ...]] = [
            (STANDARD_LOAD, "new", "Main", "Mt,Meditech", {"mnemonic": mnemonic, "active": True, "name": name})
        ]
        history += [
            (edited, "new", "Facilities", "Okafor,Renata", {"facility": names[fac]}) for fac in facilities
        ]
        s.entry(d, mnemonic, name, source="Standard", facilities=facilities, history=history)
