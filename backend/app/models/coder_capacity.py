"""ABS Coder Capacity: per-day capacity overrides of a coder (weekly capacities live on the
coder's `coder-capacity` dictionary entry)."""

from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import Date, DateTime, ForeignKey, Index, Integer, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CoderCapacityOverride(Base):
    """Override Capacity of one coder on one day (growing: up to one row per coder per day)."""

    __tablename__ = "coder_capacity_overrides"
    __table_args__ = (UniqueConstraint("coder_id", "day", name="uq_coder_capacity_overrides_coder_day"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    coder_id: Mapped[int] = mapped_column(
        ForeignKey("staff_users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    day: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    override_capacity: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)


class CapacityRecalculation(Base):
    """Recalculate Capacity result: one coder's total capacity over a Begin / End Date range
    (growing: one row per coder per recalculation)."""

    __tablename__ = "capacity_recalculations"
    __table_args__ = (Index("ix_capacity_recalculations_coder_run", "coder_id", "run_at", "id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    coder_id: Mapped[int] = mapped_column(
        ForeignKey("staff_users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    begin_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date] = mapped_column(Date, nullable=False)
    days: Mapped[int] = mapped_column(Integer, nullable=False)
    total_capacity: Mapped[int] = mapped_column(Integer, nullable=False)
    override_days: Mapped[int] = mapped_column(Integer, nullable=False)
    run_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    run_by_id: Mapped[int] = mapped_column(
        ForeignKey("staff_users.id", ondelete="RESTRICT"), nullable=False, index=True
    )
