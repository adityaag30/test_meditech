"""ABS selection files: numbered account lists built from data-field criteria (Compile Selected
Accounts) and each user's Patient List Criteria (Submission Management Desktop)."""

from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.patient import Account
from app.models.reference import Facility, StaffUser


class SelectionFile(Base):
    """One selection file or patient list (growing). `kind` = "selection" (numbered file) or
    "patient_list" (a user's Patient List Criteria; no file number)."""

    __tablename__ = "selection_files"
    __table_args__ = (Index("ix_selection_files_kind_owner", "kind", "created_by_id", "updated_at"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    kind: Mapped[str] = mapped_column(String(16), nullable=False, default="selection")
    file_number: Mapped[int | None] = mapped_column(Integer, unique=True, nullable=True, index=True)
    title: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    # Patient / Statistical
    compile_type: Mapped[str] = mapped_column(String(16), nullable=False, default="Patient")
    # "" (no limit) or "Sampling of Accounts"; limit_within "All".
    limit_type: Mapped[str] = mapped_column(String(32), nullable=False, default="")
    limit_within: Mapped[str] = mapped_column(String(16), nullable=False, default="")
    limit_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    copy_from_file_number: Mapped[int | None] = mapped_column(Integer, nullable=True)
    # Patient list only: date criteria shown in the header of the form.
    from_reg_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    thru_reg_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    from_discharge_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    thru_discharge_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    # New (never compiled) / Compiled
    compile_status: Mapped[str] = mapped_column(String(16), nullable=False, default="New")
    compiled_by_id: Mapped[int | None] = mapped_column(
        ForeignKey("staff_users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    compile_device: Mapped[str] = mapped_column(String(24), nullable=False, default="")
    compile_started_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    compile_completed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    total_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    accessible_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    last_accessed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_by_id: Mapped[int] = mapped_column(
        ForeignKey("staff_users.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    compiled_by: Mapped[StaffUser | None] = relationship(foreign_keys=[compiled_by_id], lazy="joined")
    facilities: Mapped[list[SelectionFileFacility]] = relationship(
        back_populates="selection_file", cascade="all, delete-orphan", order_by="SelectionFileFacility.position"
    )
    fields: Mapped[list[SelectionFileField]] = relationship(
        back_populates="selection_file",
        cascade="all, delete-orphan",
        order_by="SelectionFileField.seq",
    )


class SelectionFileFacility(Base):
    """A facility a selection file compiles from, with its compiled account count (bounded per file)."""

    __tablename__ = "selection_file_facilities"
    __table_args__ = (UniqueConstraint("selection_file_id", "facility_id", name="uq_selection_file_facility"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    selection_file_id: Mapped[int] = mapped_column(
        ForeignKey("selection_files.id", ondelete="CASCADE"), nullable=False, index=True
    )
    facility_id: Mapped[int] = mapped_column(ForeignKey("facilities.id"), nullable=False, index=True)
    position: Mapped[int] = mapped_column(Integer, nullable=False)
    compiled_count: Mapped[int | None] = mapped_column(Integer, nullable=True)

    selection_file: Mapped[SelectionFile] = relationship(back_populates="facilities")
    facility: Mapped[Facility] = relationship(lazy="joined")


class SelectionFileField(Base):
    """One criteria row (bounded per file): a Sort Field row (`section` "sort") or a Data Field row
    ("data"). In-list operators keep their values in `values`."""

    __tablename__ = "selection_file_fields"
    __table_args__ = (UniqueConstraint("selection_file_id", "section", "seq", name="uq_selection_file_field_seq"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    selection_file_id: Mapped[int] = mapped_column(
        ForeignKey("selection_files.id", ondelete="CASCADE"), nullable=False, index=True
    )
    section: Mapped[str] = mapped_column(String(8), nullable=False)
    seq: Mapped[int] = mapped_column(Integer, nullable=False)
    field_key: Mapped[str] = mapped_column(String(40), nullable=False)
    operator: Mapped[str] = mapped_column(String(24), nullable=False, default="")
    from_value: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    thru_value: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    thru_exact: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    values: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)

    selection_file: Mapped[SelectionFile] = relationship(back_populates="fields")


class SelectionFileAccount(Base):
    """An account compiled into a selection file or patient list (growing), in sort order."""

    __tablename__ = "selection_file_accounts"
    __table_args__ = (
        UniqueConstraint("selection_file_id", "seq", name="uq_selection_file_account_seq"),
        Index("ix_selection_file_accounts_file_account", "selection_file_id", "account_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    selection_file_id: Mapped[int] = mapped_column(
        ForeignKey("selection_files.id", ondelete="CASCADE"), nullable=False, index=True
    )
    account_id: Mapped[int] = mapped_column(ForeignKey("accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    seq: Mapped[int] = mapped_column(Integer, nullable=False)


class StatisticsCriteria(Base):
    """Abstracting Statistical Desktop criteria of a user (bounded: one row per user)."""

    __tablename__ = "statistics_criteria"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("staff_users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True
    )
    from_date: Mapped[date] = mapped_column(Date, nullable=False)
    thru_date: Mapped[date] = mapped_column(Date, nullable=False)
    # Daily / Monthly / Yearly
    period: Mapped[str] = mapped_column(String(8), nullable=False, default="Daily")
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)



# Statistical Desktop grid: counts per ABS status, registration day and facility.
Index("ix_accounts_abs_status_admit", Account.abs_status, Account.admit_at, Account.facility_id)
