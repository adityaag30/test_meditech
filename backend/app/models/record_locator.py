"""HIM Record Locator: paper record portions, their sign-outs and requests (all growing).

Locations, chart request reasons, registration types and services are entries of the
`location`, `chart-request-reason`, `registration-type` and `service` dictionaries.
"""

from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import Date, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.dictionary import DictionaryEntry
from app.models.patient import Account, Patient
from app.models.reference import StaffUser


class RecordPortion(Base):
    """One physical portion of a patient's paper record (a visit's chart, a film jacket, …)."""

    __tablename__ = "record_portions"
    __table_args__ = (Index("ix_record_portions_patient_id_id", "patient_id", "id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    patient_id: Mapped[int] = mapped_column(ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    account_id: Mapped[int | None] = mapped_column(
        ForeignKey("accounts.id", ondelete="SET NULL"), nullable=True, index=True
    )
    # Chart, Volume 2, Films, Fetal Monitor Strips
    portion_type: Mapped[str] = mapped_column(String(30), nullable=False)
    perm_location_id: Mapped[int | None] = mapped_column(
        ForeignKey("dictionary_entries.id"), nullable=True, index=True
    )
    perm_from_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    perm_comment: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    patient: Mapped[Patient] = relationship()
    account: Mapped[Account | None] = relationship()
    perm_location: Mapped[DictionaryEntry | None] = relationship()


class RecordSignout(Base):
    """A portion signed out to a location or a user; open until `returned_at` is set."""

    __tablename__ = "record_signouts"
    __table_args__ = (
        Index("ix_record_signouts_open_date", "returned_at", "date_out", "id"),
        Index("ix_record_signouts_portion_open", "portion_id", "returned_at"),
        Index("ix_record_signouts_by_when", "signed_out_by_id", "signed_out_at"),
        Index("ix_record_signouts_returned_by_when", "returned_by_id", "returned_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    portion_id: Mapped[int] = mapped_column(
        ForeignKey("record_portions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    patient_id: Mapped[int] = mapped_column(ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    location_id: Mapped[int | None] = mapped_column(ForeignKey("dictionary_entries.id"), nullable=True, index=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("staff_users.id"), nullable=True, index=True)
    date_out: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    comment: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    signed_out_by_id: Mapped[int] = mapped_column(ForeignKey("staff_users.id"), nullable=False, index=True)
    signed_out_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    returned_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True, index=True)
    returned_by_id: Mapped[int | None] = mapped_column(ForeignKey("staff_users.id"), nullable=True, index=True)

    portion: Mapped[RecordPortion] = relationship()
    patient: Mapped[Patient] = relationship()
    location: Mapped[DictionaryEntry | None] = relationship()
    user: Mapped[StaffUser | None] = relationship(foreign_keys=[user_id])


class RecordRequest(Base):
    """A request for a portion (Pending until filled by a sign-out or cancelled)."""

    __tablename__ = "record_requests"
    __table_args__ = (
        Index("ix_record_requests_status_needed", "status", "date_needed", "id"),
        Index("ix_record_requests_portion_status", "portion_id", "status"),
        Index("ix_record_requests_by_when", "requested_by_id", "requested_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    portion_id: Mapped[int] = mapped_column(
        ForeignKey("record_portions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    patient_id: Mapped[int] = mapped_column(ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    requester_id: Mapped[int] = mapped_column(ForeignKey("staff_users.id"), nullable=False, index=True)
    location_id: Mapped[int | None] = mapped_column(ForeignKey("dictionary_entries.id"), nullable=True, index=True)
    reason_id: Mapped[int] = mapped_column(ForeignKey("dictionary_entries.id"), nullable=False, index=True)
    priority: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    date_needed: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    comment: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    # Pending, Filled, Cancelled
    status: Mapped[str] = mapped_column(String(10), nullable=False, index=True)
    requested_by_id: Mapped[int] = mapped_column(ForeignKey("staff_users.id"), nullable=False, index=True)
    requested_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    closed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    closed_by_id: Mapped[int | None] = mapped_column(ForeignKey("staff_users.id"), nullable=True, index=True)

    portion: Mapped[RecordPortion] = relationship()
    patient: Mapped[Patient] = relationship()
    requester: Mapped[StaffUser] = relationship(foreign_keys=[requester_id])
    location: Mapped[DictionaryEntry | None] = relationship(foreign_keys=[location_id])
    reason: Mapped[DictionaryEntry] = relationship(foreign_keys=[reason_id])
