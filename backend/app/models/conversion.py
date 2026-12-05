"""ABS conversion: one row per conversion volume (a legacy abstract file loaded into ABS)."""

from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ConversionRun(Base):
    """A conversion volume: its Load File settings and the read counts of its load (growing)."""

    __tablename__ = "conversion_runs"
    __table_args__ = (Index("ix_conversion_runs_status_volume", "status", "volume"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    volume: Mapped[int] = mapped_column(Integer, unique=True, nullable=False, index=True)
    active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    description: Mapped[str] = mapped_column(String(80), nullable=False)
    file_path: Mapped[str] = mapped_column(String(160), nullable=False)
    file_name: Mapped[str] = mapped_column(String(80), nullable=False)
    file_header: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    file_creation_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    accounts_in_file: Mapped[int | None] = mapped_column(Integer, nullable=True)
    save_as_external_file: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    comment: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    pre_load_errors_only: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    disable_mutexes: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    process_errors_as_warnings: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    error_logging: Mapped[str] = mapped_column(String(16), nullable=False, default="Standard")
    suppress_error_logging: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    load_client: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    allow_multi_processing: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    multi_process_max_jobs: Mapped[int | None] = mapped_column(Integer, nullable=True)
    multi_process_group: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    # Read counts of the load; null until the volume's file has been read.
    start_time: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    end_time: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    accounts_read: Mapped[int | None] = mapped_column(Integer, nullable=True)
    records_read: Mapped[int | None] = mapped_column(Integer, nullable=True)
    abs_objects: Mapped[int | None] = mapped_column(Integer, nullable=True)
    error_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    discrepancy_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    # "Saved" (file not read yet), "Loaded", or "Initialized" (rolled back).
    status: Mapped[str] = mapped_column(String(16), nullable=False, default="Saved")
    initialized_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    initialized_by_id: Mapped[int | None] = mapped_column(
        ForeignKey("staff_users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    created_by_id: Mapped[int] = mapped_column(
        ForeignKey("staff_users.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
