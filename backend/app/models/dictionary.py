"""Generic abstracting dictionaries: catalog, entries, history, report runs."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    UniqueConstraint,
    false,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.reference import Facility, StaffUser


class Dictionary(Base):
    """One MEDITECH dictionary (bounded catalog, ~50 rows)."""

    __tablename__ = "dictionaries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    key_label: Mapped[str] = mapped_column(String(60), nullable=False)
    lookup_title: Mapped[str] = mapped_column(String(80), nullable=False)
    versioned: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    editable: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    has_facilities: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    # Mnemonics are numbers (e.g. MDC "1".."25"): lookups order them numerically.
    numeric_keys: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, server_default=false())
    # Versioned by the entries of another dictionary (e.g. `hcpcs-cpt-version`) instead of the
    # grouper versions; such screens open with an empty Version field.
    version_dictionary: Mapped[str | None] = mapped_column(String(64), nullable=True)
    # Edit-control definition shown on the CMS System Status tab; null = default definition.
    edit_controls: Mapped[dict[str, Any] | None] = mapped_column(JSON, nullable=True)


class DictionaryEntry(Base):
    """One entry of a dictionary (growing: full code sets × versions)."""

    __tablename__ = "dictionary_entries"
    __table_args__ = (
        # Unversioned dictionaries store version "" so the unique key holds in SQLite
        # (NULLs never collide in a UNIQUE index).
        UniqueConstraint("dictionary_id", "version", "mnemonic", name="uq_dictionary_entries_key"),
        Index("ix_dictionary_entries_mnemonic_key", "dictionary_id", "version", "search_mnemonic", "id"),
        Index("ix_dictionary_entries_sort_key", "dictionary_id", "version", "sort_mnemonic", "id"),
        Index("ix_dictionary_entries_name_key", "dictionary_id", "version", "search_name", "id"),
        Index("ix_dictionary_entries_category_key", "dictionary_id", "version", "category", "sort_mnemonic", "id"),
        Index(
            "ix_dictionary_entries_active_mnemonic",
            "dictionary_id",
            "version",
            "active",
            "search_mnemonic",
            "id",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    dictionary_id: Mapped[int] = mapped_column(
        ForeignKey("dictionaries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    version: Mapped[str] = mapped_column(String(8), nullable=False, default="")
    mnemonic: Mapped[str] = mapped_column(String(40), nullable=False)
    search_mnemonic: Mapped[str] = mapped_column(String(40), nullable=False)
    # Lookup order of the Mnemonic sort: search_mnemonic, or zero-padded for numeric dictionaries.
    sort_mnemonic: Mapped[str] = mapped_column(String(40), nullable=False, server_default="")
    active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    # Lookup partition (HCPCS level "I" / "II", code-edit code type "DX" / "HCPCS"); "" = none.
    category: Mapped[str] = mapped_column(String(16), nullable=False, default="", server_default="")
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    search_name: Mapped[str] = mapped_column(String(255), nullable=False)
    source: Mapped[str] = mapped_column(String(16), nullable=False, default="Standard")
    attributes: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=dict)
    last_edited_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    facilities: Mapped[list["DictionaryEntryFacility"]] = relationship(
        back_populates="entry", cascade="all, delete-orphan", order_by="DictionaryEntryFacility.position"
    )


class DictionaryEntryWord(Base):
    """Word index of entry names for "Any Word" lookups (prefix match on an indexed column)."""

    __tablename__ = "dictionary_entry_words"
    __table_args__ = (
        Index("ix_dictionary_entry_words_key", "dictionary_id", "version", "word", "entry_id"),
    )

    entry_id: Mapped[int] = mapped_column(
        ForeignKey("dictionary_entries.id", ondelete="CASCADE"), primary_key=True, index=True
    )
    word: Mapped[str] = mapped_column(String(60), primary_key=True)
    dictionary_id: Mapped[int] = mapped_column(
        ForeignKey("dictionaries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    version: Mapped[str] = mapped_column(String(8), nullable=False, default="")


class DictionaryEntryFacility(Base):
    """Facilities an entry applies to (Facility rows of facility-scoped dictionaries)."""

    __tablename__ = "dictionary_entry_facilities"

    entry_id: Mapped[int] = mapped_column(
        ForeignKey("dictionary_entries.id", ondelete="CASCADE"), primary_key=True, index=True
    )
    facility_id: Mapped[int] = mapped_column(
        ForeignKey("facilities.id", ondelete="CASCADE"), primary_key=True, index=True
    )
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    entry: Mapped[DictionaryEntry] = relationship(back_populates="facilities")
    facility: Mapped[Facility] = relationship()


class DictionaryEntryHistory(Base):
    """Audit row written by every save of an entry (growing)."""

    __tablename__ = "dictionary_entry_history"
    __table_args__ = (Index("ix_dictionary_entry_history_entry_when", "entry_id", "occurred_at", "id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    entry_id: Mapped[int] = mapped_column(
        ForeignKey("dictionary_entries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    occurred_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    action: Mapped[str] = mapped_column(String(8), nullable=False)
    record: Mapped[str] = mapped_column(String(40), nullable=False, default="Main")
    user_id: Mapped[int] = mapped_column(ForeignKey("staff_users.id"), nullable=False, index=True)
    client: Mapped[str] = mapped_column(String(24), nullable=False)
    changed_fields: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=dict)

    user: Mapped[StaffUser] = relationship()


class DictionaryQueueStatus(Base):
    """Dictionary transaction queue status (CMS System Status tab; bounded, one row per queue)."""

    __tablename__ = "dictionary_queue_status"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    queue: Mapped[str] = mapped_column(String(8), unique=True, nullable=False)
    position: Mapped[int] = mapped_column(Integer, nullable=False)
    pending_transactions: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_sequence: Mapped[int] = mapped_column(Integer, nullable=False)
    last_dictionary: Mapped[str | None] = mapped_column(String(60), nullable=True)
    last_mnemonic: Mapped[str | None] = mapped_column(String(60), nullable=True)


class DictionaryReportRun(Base):
    """A dictionary report sent to a print destination (growing)."""

    __tablename__ = "dictionary_report_runs"
    __table_args__ = (Index("ix_dictionary_report_runs_dict_when", "dictionary_id", "run_at"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    dictionary_id: Mapped[int] = mapped_column(
        ForeignKey("dictionaries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    version: Mapped[str] = mapped_column(String(8), nullable=False, default="")
    criteria: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    report_format: Mapped[str] = mapped_column(String(8), nullable=False)
    destination: Mapped[str] = mapped_column(String(16), nullable=False)
    copies: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    run_by_id: Mapped[int] = mapped_column(ForeignKey("staff_users.id"), nullable=False, index=True)
    run_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
