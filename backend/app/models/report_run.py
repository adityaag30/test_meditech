"""Report requests of the inquiry and report-prompt screens (CC Exclusion, GEMs, MRM reports,
Record Locator reports): criteria, destination and copies under a short report key (growing)."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy import JSON, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ReportRun(Base):
    """One requested report with its criteria and destination."""

    __tablename__ = "report_runs"
    __table_args__ = (Index("ix_report_runs_report_run_at", "report", "run_at", "id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    # cc-exclusion, gems, MRM report keys, rl-signed-out, rl-productivity
    report: Mapped[str] = mapped_column(String(16), nullable=False)
    criteria: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    destination: Mapped[str] = mapped_column(String(12), nullable=False)
    copies: Mapped[int] = mapped_column(Integer, nullable=False)
    user_id: Mapped[int] = mapped_column(ForeignKey("staff_users.id"), nullable=False, index=True)
    run_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
