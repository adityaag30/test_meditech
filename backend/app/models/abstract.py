"""An account's abstract (coded diagnoses, procedures, HCPCS/CPTs, providers, projects, special studies),
its ABS inquiry transactions and coding tasks. Read and written by the Abstracting Coder Desktop."""

from __future__ import annotations

from datetime import date, datetime
from typing import Any

from sqlalchemy import JSON, Boolean, Date, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class AccountAbstract(Base):
    """Abstract-level fields of one account (at most one row per account; grows with accounts)."""

    __tablename__ = "account_abstracts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    account_id: Mapped[int] = mapped_column(
        ForeignKey("accounts.id", ondelete="CASCADE"), unique=True, nullable=False, index=True
    )
    reason_for_visit: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    drg_version: Mapped[str] = mapped_column(String(8), nullable=False, default="43.1")
    hcpcs_version: Mapped[str] = mapped_column(String(8), nullable=False, default="20260101")
    # MIS Provider mnemonics ("" when not entered).
    primary_care_provider: Mapped[str] = mapped_column(String(16), nullable=False, default="")
    attending_provider: Mapped[str] = mapped_column(String(16), nullable=False, default="")
    family_provider: Mapped[str] = mapped_column(String(16), nullable=False, default="")
    referring_provider: Mapped[str] = mapped_column(String(16), nullable=False, default="")
    other_providers: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    # [{mnemonic, assigned_by_id, last_edited_by_id, last_edit_at, comments: [..]}] (a handful per account).
    projects: Mapped[list[dict[str, Any]]] = mapped_column(JSON, nullable=False, default=list)
    special_studies: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    studies_edited_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    studies_edited_by_id: Mapped[int | None] = mapped_column(ForeignKey("staff_users.id"), nullable=True, index=True)
    last_edit_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    last_user_id: Mapped[int | None] = mapped_column(ForeignKey("staff_users.id"), nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)


class AbstractCode(Base):
    """One coded line of an account's abstract (growing).

    `kind`: `rfv` (patient's reason-for-visit diagnosis), `dx` (diagnosis), `px` (ICD procedure),
    `hcpcs` (HCPCS/CPT). `code_date` is the effective date (dx / rfv) or service date (px / hcpcs).
    """

    __tablename__ = "abstract_codes"
    __table_args__ = (Index("ix_abstract_codes_account_kind_seq", "account_id", "kind", "seq", unique=True),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    account_id: Mapped[int] = mapped_column(ForeignKey("accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    kind: Mapped[str] = mapped_column(String(6), nullable=False, index=True)
    seq: Mapped[int] = mapped_column(Integer, nullable=False)
    code: Mapped[str] = mapped_column(String(16), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    code_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    alt: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    source: Mapped[str] = mapped_column(String(8), nullable=False, default="ABS")
    admit: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    visit: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    add: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    poa: Mapped[str] = mapped_column(String(1), nullable=False, default="")
    modifiers: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    quantity: Mapped[int | None] = mapped_column(Integer, nullable=True)
    subcategory: Mapped[str] = mapped_column(String(8), nullable=False, default="")
    asa_code: Mapped[str] = mapped_column(String(16), nullable=False, default="")
    # MIS Provider mnemonics; the first surgeon is the principal surgeon.
    surgeons: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    anesthesia: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    anesthetists: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)


class AbsInquiryTransaction(Base):
    """One change to an account's abstract, listed by ABS Inquiries → Transactions (growing)."""

    __tablename__ = "abs_inquiry_transactions"
    __table_args__ = (Index("ix_abs_inquiry_txn_account_at", "account_id", "txn_at", "id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    account_id: Mapped[int] = mapped_column(ForeignKey("accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    txn_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    # Edit / Late / Ignored / Status (the Include check boxes).
    txn_type: Mapped[str] = mapped_column(String(8), nullable=False, index=True)
    field: Mapped[str] = mapped_column(String(60), nullable=False)
    from_value: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    to_value: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    user_id: Mapped[int] = mapped_column(ForeignKey("staff_users.id"), nullable=False, index=True)
    source: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    procedure: Mapped[str] = mapped_column(String(60), nullable=False, default="")


class CodingTask(Base):
    """A coding task sent about an account (ABS Inquiries → Task History; growing)."""

    __tablename__ = "coding_tasks"
    __table_args__ = (Index("ix_coding_tasks_account_at", "account_id", "task_at", "id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    account_id: Mapped[int] = mapped_column(ForeignKey("accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    task_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    task_type: Mapped[str] = mapped_column(String(40), nullable=False)
    to_user_id: Mapped[int] = mapped_column(ForeignKey("staff_users.id"), nullable=False, index=True)
    assigned_user_id: Mapped[int | None] = mapped_column(ForeignKey("staff_users.id"), nullable=True, index=True)
    subject: Mapped[str] = mapped_column(String(120), nullable=False)
    # Open / In Progress / Done
    status: Mapped[str] = mapped_column(String(16), nullable=False, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
