"""Seed the outpatient code-set dictionaries: HCPCS/CPT (+ Version, Modifier, HCPCS code edits),
APC (+ Version), and the APG / APG MDC / ASC Group dictionaries, which have no content loaded.
Idempotent through `_EntrySeeder`."""

from __future__ import annotations

from typing import TYPE_CHECKING

from .outpatient_data import (
    APC_CONVERSION_FACTOR,
    APC_CONVERSION_LOAD,
    APC_ENTRY_VERSIONS,
    APC_FIXED_RATES,
    APC_VERSION_LOADS,
    APCS,
    HCPCS_CODE_EDITS,
    HCPCS_CODES,
    HCPCS_VERSIONS,
    MODIFIER_24_LONG,
    MODIFIERS,
    OSTEOARTHRITIS_LONG,
    apc_versions,
)
from .risk_adjustment_data import code_edit_attributes

if TYPE_CHECKING:
    from .seed_dictionaries import HistoryItem, _EntrySeeder

# Device of the content-load jobs (fictional Marlowe Coast device id).
_LOAD_DEVICE = "MCWQBGC01EFL2"


def _newest_first(mnemonic: str) -> str:
    """Mnemonic-sort key listing YYYYMMDD version mnemonics newest first, as the product does."""
    return f"{99999999 - int(mnemonic):08d}"


def seed_outpatient_dictionaries(s: _EntrySeeder) -> None:
    _seed_hcpcs_versions(s)
    _seed_hcpcs_code_edits(s)
    _seed_hcpcs(s)
    _seed_modifiers(s)
    _seed_apc_versions(s)
    _seed_apcs(s)
    for slug in ("apg-version", "apg", "apg-mdc", "asc-group"):
        s.dictionary(slug)


def _seed_hcpcs_versions(s: _EntrySeeder) -> None:
    versions = s.dictionary("hcpcs-cpt-version")
    for mnemonic, effective, stamp, user in HCPCS_VERSIONS:
        name = f"January 1, {effective.year} Version"
        s.entry(
            versions, mnemonic, name, sort_key=_newest_first(mnemonic),
            attributes={"effective_date": effective.isoformat()},
            history=[
                (stamp, "new", "Main", user,
                 {"mnemonic": mnemonic, "active": True, "name": name, "effective_date": mnemonic}, _LOAD_DEVICE),
            ],
        )


def _seed_hcpcs_code_edits(s: _EntrySeeder) -> None:
    code_edit = s.dictionary("code-edit")
    for mnemonic, name in HCPCS_CODE_EDITS:
        s.entry(
            code_edit, mnemonic, name, category="HCPCS", attributes=code_edit_attributes(mnemonic),
            history=[("11/20/25 10:10", "new", "Main", "Mt,Meditech", {"mnemonic": mnemonic, "active": True, "name": name})],
        )


def _seed_hcpcs(s: _EntrySeeder) -> None:
    """Every code in every release. 0005F's 01/01/2026 long description arrived with the 12/17/25 reload."""
    hcpcs = s.dictionary("hcpcs-cpt")
    for version, _effective, _stamp, _user in HCPCS_VERSIONS:
        for code, name, level, inpatient_only in HCPCS_CODES:
            hist: list[HistoryItem] = [
                ("12/10/25 12:08", "new", "Main", "Mt,Meditech",
                 {"mnemonic": code, "active": True, "name": name, "level": level, "source": "Standard"}, _LOAD_DEVICE),
            ]
            long_description = ""
            if code == "0005F":
                hist += [
                    ("12/17/25 12:36", "new", "LongDescription", "Background Daemon",
                     {"instance": ["20260101"], "long_description": ""}),
                    ("12/17/25 14:40", "edit", "LongDescription", "Background Daemon",
                     {"instance": ["20260101"], "long_description": OSTEOARTHRITIS_LONG}),
                ]
                if version == "20260101":
                    long_description = OSTEOARTHRITIS_LONG
            s.entry(
                hcpcs, code, name, version=version, category=level,
                attributes={
                    "pla": False, "inpatient_only": inpatient_only, "test_name": "", "lab_name": "",
                    "manufacturer_name": "", "long_description": long_description, "effective_from": None,
                    "effective_thru": None, "confidential": None, "code_edits": [],
                },
                history=hist,
            )


# Loaded but inactive (the default Active lookup does not list them); older abstracts still carry them.
INACTIVE_MODIFIERS = {"2P"}


def _seed_modifiers(s: _EntrySeeder) -> None:
    modifier = s.dictionary("hcpcs-cpt-modifier")
    for code, name, level, anesthesia in MODIFIERS:
        active = code not in INACTIVE_MODIFIERS
        s.entry(
            modifier, code, name, category=level, active=active,
            attributes={
                "anesthesia": anesthesia,
                "long_description": MODIFIER_24_LONG if code == "24" else "",
                "effective_dates": [],
            },
            history=[
                ("12/10/25 12:54", "new", "Main", "Mt,Meditech",
                 {"mnemonic": code, "active": active, "name": name, "level": level}, _LOAD_DEVICE),
            ],
        )


def _seed_apc_versions(s: _EntrySeeder) -> None:
    versions = s.dictionary("apc-version")
    for mnemonic, effective, name in apc_versions():
        stamp, user = APC_VERSION_LOADS.get(mnemonic, APC_CONVERSION_LOAD)
        s.entry(
            versions, mnemonic, name, sort_key=_newest_first(mnemonic),
            attributes={"effective_date": effective.isoformat()},
            history=[
                (stamp, "new", "Main", user,
                 {"mnemonic": mnemonic, "active": True, "name": name, "effective_date": mnemonic}, _LOAD_DEVICE),
            ],
        )


def _money(rate: float) -> tuple[str, str]:
    """(national, minimum) unadjusted copayment: 20% of the payment rate."""
    copay = f"{rate * 0.2:.2f}"
    return copay, copay


def _seed_apcs(s: _EntrySeeder) -> None:
    apc = s.dictionary("apc")
    for version in APC_ENTRY_VERSIONS:
        for code, name, status_indicator, weight in APCS:
            rate = APC_FIXED_RATES.get(code, weight * APC_CONVERSION_FACTOR)
            national, minimum = _money(rate)
            if code in APC_FIXED_RATES:
                national = "0.00"
            hist: list[HistoryItem] = [
                ("12/10/25 11:36", "new", "Main", "Mt,Meditech", {"mnemonic": code, "active": True, "name": name}, _LOAD_DEVICE),
            ]
            if code == "709":
                hist.append(
                    ("06/25/26 14:46", "edit", "VersionData", "Background Daemon", {"instance": ["20260701"], "rate": f"{rate:.3f}"})
                )
            s.entry(
                apc, code, name, version=version,
                attributes={
                    "non_cms": False, "status": status_indicator, "weight": f"{weight:.4f}", "rate": f"{rate:.3f}",
                    "national_copay": national, "minimum_copay": minimum,
                },
                history=hist,
            )
