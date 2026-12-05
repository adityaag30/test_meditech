"""Abstracting background jobs shown by Abstracting System Status (growing: daily runs)."""

from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import Date, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class AbsSystemJob(Base):
    """One run of an abstracting background job, or a step of one (`parent_id`)."""

    __tablename__ = "abs_system_jobs"
    __table_args__ = (
        Index("ix_abs_system_jobs_panel_recent", "facility_id", "panel", "parent_id", "stats_date", "started_at", "id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    # Null for jobs that run once for all facilities (Daily Capacity Statistics).
    facility_id: Mapped[int | None] = mapped_column(
        ForeignKey("facilities.id", ondelete="CASCADE"), nullable=True, index=True
    )
    # midnight_run, daily_charge, submission, daily_stats, monthly_stats, yearly_stats,
    # capacity_stats, stats_purge, capacity_purge
    panel: Mapped[str] = mapped_column(String(16), nullable=False, index=True)
    parent_id: Mapped[int | None] = mapped_column(
        ForeignKey("abs_system_jobs.id", ondelete="CASCADE"), nullable=True, index=True
    )
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    job_description: Mapped[str] = mapped_column(String(60), nullable=False, default="")
    stats_date: Mapped[date | None] = mapped_column(Date, nullable=True, index=True)
    # JANDEC for fiscal-calendar statistics; "" for calendar statistics.
    fiscal_calendar: Mapped[str] = mapped_column(String(8), nullable=False, default="")
    file_num: Mapped[str] = mapped_column(String(8), nullable=False, default="")
    # Completed, Not Started, Running
    status: Mapped[str] = mapped_column(String(16), nullable=False)
    started_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True, index=True)
    ended_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    client: Mapped[str] = mapped_column(String(24), nullable=False, default="")
    last_updated_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    # Daily Charge Txn Compile: charges posted through this day.
    posted_through: Mapped[date | None] = mapped_column(Date, nullable=True)
    # Scheduled submission files: Schedule / Type.
    schedule: Mapped[str] = mapped_column(String(24), nullable=False, default="")
    file_type: Mapped[str] = mapped_column(String(24), nullable=False, default="")
