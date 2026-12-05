"""Seed the DRG dictionaries: ABS Financial Class, DRG Cost Weight and LOS, DRG Reimbursement
Rate, Grouper, Grouper Version (Non-CMS DRG has no entries). Idempotent through `_EntrySeeder`."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from .dictionary_data import GROUPER_VERSIONS
from .drg_data import (
    ABS_FINANCIAL_CLASSES,
    COST_WEIGHT_DATES,
    DRG_001_VALUES,
    DRG_ADDED_IN,
    GROUPERS,
    MS_DRGS,
    REIMBURSEMENT_RATES,
    STANDARD_ROWS,
    download_files,
    grouper_version_sort_key,
)

if TYPE_CHECKING:
    from .seed_dictionaries import HistoryItem, _EntrySeeder

_CONTENT_LOAD = "12/10/25 15:20"
_STANDARD_LOAD = "03/26/26 06:11"


def seed_drg_dictionaries(s: _EntrySeeder) -> None:
    _seed_financial_classes(s)
    _seed_cost_weights(s)
    _seed_reimbursement_rates(s)
    _seed_groupers(s)
    _seed_grouper_versions(s)
    s.dictionary("non-cms-drg")


def _seed_financial_classes(s: _EntrySeeder) -> None:
    fin = s.dictionary("abs-financial-class")
    for mnemonic, name in ABS_FINANCIAL_CLASSES:
        s.entry(
            fin, mnemonic, name, source="Customer",
            history=[("06/03/25 08:21", "new", "Main", "Okafor,Renata", {"mnemonic": mnemonic, "active": True, "name": name})],
        )


def _cost_rows(code: str, weight: float, alos: float, glos: float) -> list[list[str]]:
    """Data rows of one DRG: national standard tables first, then every class × effective date."""
    rows: list[list[str]] = []
    for cls, when, wf, lf in STANDARD_ROWS:
        if code == "001" and cls == "STANDARD":
            w, a, g = DRG_001_VALUES["STANDARD"]
        else:
            w, a, g = f"{weight * wf:.4f}", f"{alos * lf:.1f}", f"{glos * lf:.1f}"
        # Long-term care rows carry the short-stay outlier (5/6 of the geometric LOS) and IPPS thresholds.
        sso = f"{float(g) * 5 / 6:.1f}" if cls == "STD.LTC" else ""
        ipps = f"{float(g) * 0.86 + 1:.1f}" if cls == "STD.LTC" else ""
        rows.append([cls, when, w, a, g, sso, ipps])
    for cls, _name in ABS_FINANCIAL_CLASSES:
        for when, wf, lf in COST_WEIGHT_DATES:
            if code == "001":
                w, a, g = DRG_001_VALUES[when]
            else:
                w, a, g = f"{weight * wf:.4f}", f"{alos * lf:.1f}", f"{glos * lf:.1f}"
            rows.append([cls, when, w, a, g, "", ""])
    return rows


def _seed_cost_weights(s: _EntrySeeder) -> None:
    """One record per (grouper version, DRG); history: content load (Main + one Data instance per
    class row) and the 43.1 standard-table load."""
    cw = s.dictionary("drg-cost-weight-los")
    for version, _effective in GROUPER_VERSIONS:
        major = int(version.split(".")[0])
        for code, name, weight, alos, glos in MS_DRGS:
            if major < DRG_ADDED_IN.get(code, 0):
                continue
            rows = _cost_rows(code, weight, alos, glos)
            hist: list[HistoryItem] = [
                (_CONTENT_LOAD, "new", "Main", "Mt,Meditech", {"mnemonic": code, "active": True}, "MCWQBGC01EFL2")
            ]
            order = [c for c, _ in ABS_FINANCIAL_CLASSES]
            for row in rows:
                cls, when, w, a, g, sso, ipps = row
                standard = cls in ("STANDARD", "STD.LTC")
                # Classes were loaded one per minute, last class first, so newest-first history
                # lists them 01, 02, … as the product does.
                loaded = f"12/10/25 15:{21 + len(order) - order.index(cls):02d}" if not standard else _STANDARD_LOAD
                hist.append(
                    (
                        loaded,
                        "new",
                        "Data",
                        "Background Daemon" if standard else "Mt,Meditech",
                        {"instance": [cls, when], "cost_weight": w, "alos": a, "glos": g, "sso": sso, "ipps": ipps},
                        "MCWQBGC02EFL2" if standard else "MCWQBGC01EFL2",
                    )
                )
            s.entry(cw, code, name, version=version, attributes={"data": rows}, history=hist)


def _seed_reimbursement_rates(s: _EntrySeeder) -> None:
    rate = s.dictionary("drg-reimbursement-rate")
    names = dict(ABS_FINANCIAL_CLASSES)
    for i, (mnemonic, rates, facility_rates) in enumerate(REIMBURSEMENT_RATES):
        hist: list[HistoryItem] = [
            ("09/14/22 10:05", "new", "Main", "Okafor,Renata", {"mnemonic": mnemonic, "active": True, "name": names[mnemonic]})
        ]
        for when, amount in rates:
            stamp = f"{when[4:6]}/{int(when[6:]) + 12 + i % 9:02d}/{when[2:4]} 1{i % 6}:{(7 * i) % 60:02d}"
            hist.append(
                (stamp, "new", "Rates", "Thibault,Marisol" if i % 2 else "Okafor,Renata", {"instance": [when], "standard_rate": amount})
            )
        attributes: dict[str, Any] = {
            "rates": [[when, amount] for when, amount in rates],
            "facility_rates": [[when, fac, active, amount] for when, fac, active, amount in facility_rates],
        }
        s.entry(rate, mnemonic, names[mnemonic], source="Customer", attributes=attributes, history=hist)


def _seed_groupers(s: _EntrySeeder) -> None:
    grouper = s.dictionary("grouper")
    for mnemonic, name, payer in GROUPERS:
        s.entry(
            grouper, mnemonic, name,
            attributes={"payer": payer, "medicare_grouper": "", "facility_programs": [], "drg_related_data": []},
            history=[
                ("11/20/25 10:10", "new", "Main", "Mt,Meditech", {"mnemonic": mnemonic, "active": True, "name": name, "source": "Standard", "payer": payer})
            ],
        )


def _seed_grouper_versions(s: _EntrySeeder) -> None:
    gv = s.dictionary("grouper-version")
    for version, effective in GROUPER_VERSIONS:
        latest = version == GROUPER_VERSIONS[-1][0]
        when, user, client = (
            ("03/25/26 09:55", "Background Daemon", "MCWQBGC02EFL2") if latest else ("12/10/25 16:01", "Mt,Meditech", "MCWQBGC01EFL2")
        )
        name = f"Version {version}"
        hist: list[HistoryItem] = [
            (
                when, "new", "Main", user,
                {
                    "mnemonic": version, "active": True, "name": name, "diagnosis_code_set": "ICD10",
                    "procedure_code_set": "ICD10", "effective_date": effective.strftime("%Y%m%d"), "code_set": "ICD10",
                },
                client,
            )
        ]
        for file in download_files(version):
            hist.append(
                (when, "new", "DictDownloadFileVersion", user, {"instance": ["2.2", file], "file_current_version": "4" if latest else "1"}, client)
            )
        s.entry(
            gv, version, name, sort_key=grouper_version_sort_key(version),
            attributes={
                "diagnosis_code_set": "ICD10", "procedure_code_set": "ICD10", "code_set": "ICD10",
                "effective_date": effective.isoformat(),
            },
            history=hist,
        )
