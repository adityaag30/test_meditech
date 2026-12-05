"""Registration Management: per-account visit data (providers, admission, guarantor, FPOC
questionnaire), insurances, registration type history, and the desktop's home worklists."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy import JSON, DateTime, ForeignKey, Index, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.patient import Account, Patient
from app.models.reference import StaffUser

# Account Lookup "Phone Num" / "Email" keys scan these patient columns by prefix.
Index("ix_patients_phone", Patient.__table__.c.phone)
Index("ix_patients_email", Patient.__table__.c.email)


class RegistrationVisit(Base):
    """Visit data of one account (growing, one row per account): providers, admission, guarantor,
    lookup detail flags and the FPOC questionnaire answers."""

    __tablename__ = "registration_visits"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    account_id: Mapped[int] = mapped_column(
        ForeignKey("accounts.id", ondelete="CASCADE"), nullable=False, unique=True, index=True
    )
    admit_provider_id: Mapped[int | None] = mapped_column(ForeignKey("staff_users.id"), nullable=True, index=True)
    attending_provider_id: Mapped[int | None] = mapped_column(ForeignKey("staff_users.id"), nullable=True, index=True)
    emergency_provider_id: Mapped[int | None] = mapped_column(ForeignKey("staff_users.id"), nullable=True, index=True)
    service: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    admission_priority: Mapped[str] = mapped_column(String(8), nullable=False, default="")
    admission_source: Mapped[str] = mapped_column(String(8), nullable=False, default="")
    critical_access_account: Mapped[str] = mapped_column(String(8), nullable=False, default="")
    reason_for_visit: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    visit_comment: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    special_indicators: Mapped[str] = mapped_column(String(40), nullable=False, default="None")
    other_names: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    conf_comm_addr: Mapped[str] = mapped_column(String(1), nullable=False, default="N")
    restrictions: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    temp_loc: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    confidential: Mapped[str] = mapped_column(String(8), nullable=False, default="")
    acct_status: Mapped[str] = mapped_column(String(16), nullable=False)
    guarantor_number: Mapped[str] = mapped_column(String(16), nullable=False, index=True)
    guarantor_name: Mapped[str] = mapped_column(String(82), nullable=False)
    guarantor_address: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    guarantor_city: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    guarantor_state: Mapped[str] = mapped_column(String(2), nullable=False, default="")
    guarantor_zip: Mapped[str] = mapped_column(String(10), nullable=False, default="")
    guarantor_phone: Mapped[str] = mapped_column(String(20), nullable=False, default="")
    guarantor_email: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    guarantor_relationship: Mapped[str] = mapped_column(String(40), nullable=False)
    # FPOC questionnaire answers keyed by question (schema: RegistrationFpoc).
    fpoc: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    account: Mapped[Account] = relationship()
    admit_provider: Mapped[StaffUser | None] = relationship(foreign_keys=[admit_provider_id])
    attending_provider: Mapped[StaffUser | None] = relationship(foreign_keys=[attending_provider_id])
    emergency_provider: Mapped[StaffUser | None] = relationship(foreign_keys=[emergency_provider_id])


class AccountInsurance(Base):
    """One insurance of an account in billing order (growing)."""

    __tablename__ = "account_insurances"
    __table_args__ = (UniqueConstraint("account_id", "seq", name="uq_account_insurances_account_seq"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    account_id: Mapped[int] = mapped_column(
        ForeignKey("accounts.id", ondelete="CASCADE"), nullable=False, index=True
    )
    seq: Mapped[int] = mapped_column(Integer, nullable=False)
    insurance: Mapped[str] = mapped_column(String(60), nullable=False)
    subscriber: Mapped[str] = mapped_column(String(82), nullable=False, default="")
    # Account Lookup "Policy Num" key: prefix scans.
    policy_number: Mapped[str] = mapped_column(String(30), nullable=False, default="", index=True)


class RegistrationTypeHistory(Base):
    """One registration type an account has held (growing): REG ER → IN on admission, …"""

    __tablename__ = "registration_type_history"
    __table_args__ = (Index("ix_registration_type_history_account_reg", "account_id", "reg_at"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    account_id: Mapped[int] = mapped_column(
        ForeignKey("accounts.id", ondelete="CASCADE"), nullable=False, index=True
    )
    reg_type: Mapped[str] = mapped_column(String(12), nullable=False)
    reg_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    dis_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    location: Mapped[str] = mapped_column(String(16), nullable=False)
    attending_provider_id: Mapped[int | None] = mapped_column(ForeignKey("staff_users.id"), nullable=True, index=True)

    attending_provider: Mapped[StaffUser | None] = relationship()


class RegistrationWorklist(Base):
    """A worklist on the Registration Management home view (bounded catalog), in its group."""

    __tablename__ = "registration_worklists"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    mnemonic: Mapped[str] = mapped_column(String(40), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    group_mnemonic: Mapped[str] = mapped_column(String(40), nullable=False)
    group_name: Mapped[str] = mapped_column(String(80), nullable=False)
    group_seq: Mapped[int] = mapped_column(Integer, nullable=False)
    seq: Mapped[int] = mapped_column(Integer, nullable=False)
