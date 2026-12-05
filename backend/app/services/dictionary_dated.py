"""Dictionaries whose records carry dated value rows, and dictionaries keyed under a qualifier.

DRG Cost Weight and LOS: one record per (grouper version, DRG); its `data` attribute holds one
row per (ABS financial class, effective date): ``[class, YYYYMMDD, cost weight, arithmetic LOS,
geometric LOS, short-stay outlier threshold, IPPS comparable threshold]``.
DRG Reimbursement Rate: one record per ABS financial class; `rates` rows are
``[YYYYMMDD, standard rate]`` and `facility_rates` rows ``[YYYYMMDD, facility, active, rate]``.
Both lists are bounded per record (classes × effective dates), so they are filtered in Python.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import date, datetime
from typing import Any

from fastapi import HTTPException, status

from app.models import DictionaryEntry


@dataclass(frozen=True)
class DatedSpec:
    """Where an entry keeps its dated rows."""

    attribute: str
    date_column: int
    # Column holding the ABS financial class the rows belong to (None: the record is the class).
    class_column: int | None


DATED: dict[str, DatedSpec] = {
    "drg-cost-weight-los": DatedSpec("data", 1, 0),
    "drg-reimbursement-rate": DatedSpec("rates", 0, None),
}

# Dictionaries whose entries sit under a qualifying entry of another dictionary: attribute name.
QUALIFIED: dict[str, str] = {"non-cms-drg": "grouper"}


def parse_row_date(value: Any) -> date | None:
    try:
        return datetime.strptime(str(value), "%Y%m%d").date()
    except ValueError:
        return None


def dated_rows(entry: DictionaryEntry, spec: DatedSpec, qualifier: str | None = None) -> list[list[Any]]:
    rows = [r for r in (entry.attributes or {}).get(spec.attribute) or [] if isinstance(r, list) and r]
    if qualifier and spec.class_column is not None:
        rows = [r for r in rows if str(r[spec.class_column]).upper() == qualifier.upper()]
    return rows


def effective_dates(entry: DictionaryEntry, slug: str, qualifier: str | None) -> list[date]:
    """Distinct effective dates of an entry's rows (for the qualifier's class), newest first."""
    spec = DATED.get(slug)
    if spec is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This dictionary has no dated values")
    if spec.class_column is not None and not qualifier:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "ABS Financial Class is required")
    found = {parse_row_date(r[spec.date_column]) for r in dated_rows(entry, spec, qualifier)}
    return sorted((d for d in found if d is not None), reverse=True)


def restrict_rows(
    slug: str,
    attributes: dict[str, Any],
    start: date | None,
    end: date | None,
    class_ok: Callable[[str], bool] | None,
) -> dict[str, Any] | None:
    """Attributes with dated rows cut to those in effect during the range (and the selected
    classes); None when no row is left."""
    spec = DATED.get(slug)
    if spec is None:
        return attributes

    def in_effect(rows: list[list[Any]], date_col: int, class_col: int | None) -> list[list[Any]]:
        """Rows effective inside the range, plus the row already in effect when it starts (per class)."""
        dated: list[tuple[date, list[Any]]] = []
        for r in rows:
            if not isinstance(r, list) or len(r) <= date_col:
                continue
            d = parse_row_date(r[date_col])
            if d is None or (end and d > end):
                continue
            if class_ok is not None and class_col is not None and not class_ok(str(r[class_col])):
                continue
            dated.append((d, r))
        latest_before: dict[str, date] = {}
        for d, r in dated:
            key = str(r[class_col]) if class_col is not None else ""
            if start and d <= start and d > latest_before.get(key, date.min):
                latest_before[key] = d
        return [
            r for d, r in dated
            if not start or d >= start or d == latest_before.get(str(r[class_col]) if class_col is not None else "")
        ]

    out = dict(attributes)
    rows = in_effect(attributes.get(spec.attribute) or [], spec.date_column, spec.class_column)
    if not rows:
        return None
    out[spec.attribute] = rows
    if "facility_rates" in attributes:
        out["facility_rates"] = in_effect(attributes["facility_rates"] or [], 0, None)
    return out
