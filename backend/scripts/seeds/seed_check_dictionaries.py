"""Check and Claim Data Set dictionaries (abstracting edit checks and claim data sets)."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from .seed_dictionaries import _EntrySeeder

STANDARD_LOAD = "11/20/25 10:10"

# (mnemonic, name, check levels, fail action, fail message, applicable programs, standard instructions)
CHECKS: list[tuple[str, str, list[str], str, str, list[str], str]] = [
    (
        "ABS CODER", "Abstract Coder Required", ["final", "file"], "Warning", "Coder is missing.", ["Statuses"],
        "Coder is required if the DRG has a status of final",
    ),
    (
        "ABS ATTEND", "Attending Provider Required", ["screen", "final"], "Error", "Attending provider is missing.",
        [], "Attending provider is required before the abstract can be final",
    ),
    (
        "ABS DISP", "Discharge Disposition Required", ["final", "file"], "Error", "Discharge disposition is missing.",
        [], "Discharge disposition is required for discharged inpatient accounts",
    ),
    (
        "ABS POA", "POA Indicator Required", ["final", "encoder"], "Warning", "POA indicator is missing.",
        ["Statuses"], "Each inpatient diagnosis needs a present on admission indicator",
    ),
    (
        "ABS PRIN DX", "Principal Diagnosis Required", ["screen", "final", "file"], "Error",
        "Principal diagnosis is missing.", [], "A principal diagnosis is required before the abstract can be final",
    ),
    (
        "ABS PROC DATE", "Procedure Date Required", ["final"], "Warning", "Procedure date is missing.", [],
        "Every coded procedure needs a procedure date",
    ),
]

# (mnemonic, name, type, data values, last edit, user)
CLAIM_DATA_SETS: list[tuple[str, str, str, list[str], str, str]] = [
    ("AM.PROVRES", "AMB Provider Req Supv Phys", "List", ["EOJ5100", "EOJ6017"], "12/10/25 12:31", "Okafor,Renata"),
    ("AM.PROVTYP", "AMB Provider Type", "List", ["CNM", "DO", "MD", "NP", "PA"], "12/10/25 12:18", "Okafor,Renata"),
]


def _check_attributes(levels: list[str], action: str, message: str, programs: list[str], instructions: str) -> dict[str, Any]:
    return {
        "reg_type_class": "",
        "states": [],
        **{f"level_{lvl}": lvl in levels for lvl in ("field", "screen", "final", "file", "encoder")},
        "effective_dates": [["01/01/99", ""]],
        "fail_action": action,
        "fail_message": message,
        "applies_to_all_programs": not programs,
        "applicable_programs": programs,
        "standard_instructions": instructions,
        "customer_instructions": "",
        "state_subm_fields": [],
        "restrict_field_level": False,
        "file_only": levels == ["file"],
        "restrict_all_edits": False,
    }


def seed_check_dictionaries(s: _EntrySeeder) -> None:
    check = s.dictionary("check")
    for mnemonic, name, levels, action, message, programs, instructions in CHECKS:
        attrs = _check_attributes(levels, action, message, programs, instructions)
        s.entry(
            check, mnemonic, name, source="Standard", attributes=attrs,
            history=[(
                STANDARD_LOAD, "new", "Main", "Mt,Meditech",
                {"mnemonic": mnemonic, "active": True, "name": name, "source": "Standard",
                 "applies_to_all_programs": attrs["applies_to_all_programs"], "restrict_field_level": False,
                 "file_only": attrs["file_only"], "restrict_all_edits": False},
            )],
        )

    claim = s.dictionary("claim-data-set")
    for mnemonic, name, kind, values, stamp, user in CLAIM_DATA_SETS:
        s.entry(
            claim, mnemonic, name, source="Customer", category=kind,
            attributes={"type": kind, "use_dictionary": "", "panel_code": "", "data_values": values, "data_value_ranges": []},
            history=[(stamp, "new", "Main", user, {"mnemonic": mnemonic, "active": True, "name": name, "type": kind})],
        )
