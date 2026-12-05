"""Seed HCC/RxHCC Version, CMS-HCC, RxHCC, ICD Diagnosis Mapping to HCC and MSA/CBSA Code, and the
ICD procedure code edits. Idempotent through `_EntrySeeder`."""

from __future__ import annotations

from typing import TYPE_CHECKING

from .risk_adjustment_data import (
    CBSAS,
    CMS_HCC_FACTORS,
    CMS_HCC_HIERARCHY,
    CMS_HCCS,
    HCC_VERSIONS,
    ICD_HCC_MAPPINGS,
    PROCEDURE_CODE_EDITS,
    RX_HCC_FACTORS,
    RX_HCC_HIERARCHY,
    RX_HCCS,
    WAGE_INDEX_TREND,
    WAGE_INDEX_YEARS,
    code_edit_attributes,
)

if TYPE_CHECKING:
    from .seed_dictionaries import _EntrySeeder

# Device of the content-load jobs (fictional Marlowe Coast device id).
_LOAD_DEVICE = "MCWQBGC01EFL2"


def seed_risk_adjustment_dictionaries(s: _EntrySeeder) -> None:
    _seed_procedure_code_edits(s)
    _seed_versions(s)
    _seed_categories(s, "hcc", CMS_HCCS, CMS_HCC_FACTORS)
    _seed_categories(s, "rxhcc", RX_HCCS, RX_HCC_FACTORS)
    _seed_mappings(s)
    _seed_cbsas(s)


def _seed_procedure_code_edits(s: _EntrySeeder) -> None:
    code_edit = s.dictionary("code-edit")
    for mnemonic, name in PROCEDURE_CODE_EDITS:
        s.entry(
            code_edit, mnemonic, name, category="PROC", attributes=code_edit_attributes(mnemonic),
            history=[("11/20/25 10:10", "new", "Main", "Mt,Meditech", {"mnemonic": mnemonic, "active": True, "name": name})],
        )


def _hierarchy_rows(model: str, labels: dict[str, str], hierarchy: dict[str, list[str]]) -> list[list[str]]:
    """[HCC category, parent code, child code] rows, one per dropped child."""
    rows: list[list[str]] = []
    for parent, children in hierarchy.items():
        for child in children:
            rows.append([model, f"{parent} {labels[parent]}", f"{child} {labels[child]}"])
    return rows


def _seed_versions(s: _EntrySeeder) -> None:
    versions = s.dictionary("hcc-rxhcc-version")
    cms = {code: label for code, label, _ in CMS_HCCS}
    rx = {code: label for code, label, _ in RX_HCCS}
    hierarchy = _hierarchy_rows("CMS-HCC", cms, CMS_HCC_HIERARCHY) + _hierarchy_rows("RxHCC", rx, RX_HCC_HIERARCHY)
    for mnemonic, name, effective, model, stamp in HCC_VERSIONS:
        s.entry(
            versions, mnemonic, name, sort_key=f"{9999 - int(mnemonic):04d}",
            attributes={"effective_date": effective.isoformat(), "model_version": model, "hierarchy": hierarchy},
            history=[
                (stamp, "new", "Main", "Mt,Meditech",
                 {"mnemonic": mnemonic, "active": True, "name": name, "effective_date": effective.strftime("%Y%m%d")},
                 _LOAD_DEVICE),
            ],
        )


def _seed_categories(
    s: _EntrySeeder, slug: str, categories: list[tuple[str, str, tuple[str, str, str]]], factors: list[str]
) -> None:
    d = s.dictionary(slug)
    for version, _name, _effective, _model, stamp in HCC_VERSIONS:
        for code, label, values in categories:
            s.entry(
                d, code, label, version=version,
                attributes={"factors": [[f, v] for f, v in zip(factors, values, strict=True)]},
                history=[
                    (stamp, "new", "Main", "Mt,Meditech",
                     {"mnemonic": code, "active": True, "name": label, "source": "Standard"}, _LOAD_DEVICE),
                ],
            )


def _seed_mappings(s: _EntrySeeder) -> None:
    mapping = s.dictionary("icd-hcc-mapping")
    cms = {code: label for code, label, _ in CMS_HCCS}
    rx = {code: label for code, label, _ in RX_HCCS}
    for version, _name, _effective, _model, stamp in HCC_VERSIONS:
        for code, name, cms_codes, rx_codes in ICD_HCC_MAPPINGS:
            s.entry(
                mapping, code, name, version=version,
                attributes={
                    "effective_thru": None,
                    "cms_hcc": bool(cms_codes),
                    "rxhcc": bool(rx_codes),
                    "cms_hccs": [[c, cms[c]] for c in cms_codes],
                    "rxhccs": [[c, rx[c]] for c in rx_codes],
                },
                history=[(stamp, "new", "Main", "Mt,Meditech", {"mnemonic": code, "active": True, "name": name}, _LOAD_DEVICE)],
            )


def _seed_cbsas(s: _EntrySeeder) -> None:
    msa = s.dictionary("msa-cbsa")
    for code, title, base in CBSAS:
        rows: list[list[str]] = []
        value = base
        for year, change in zip(WAGE_INDEX_YEARS, WAGE_INDEX_TREND, strict=True):
            value = value * (1 + change)
            rows.append([year, f"{value:.4f}"])
        s.entry(
            msa, code, title,
            attributes={"wage_index": list(reversed(rows))},
            history=[
                ("08/14/23 09:12", "new", "Main", "Mt,Meditech", {"mnemonic": code, "active": True, "name": title}, _LOAD_DEVICE),
                ("08/12/25 09:40", "edit", "WageIndex", "Mt,Meditech", {"instance": ["10/01/25"], "wage_index": rows[-1][1]},
                 _LOAD_DEVICE),
            ],
        )
