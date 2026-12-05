"""Grouper update routines: the vendor's WEB version catalog, grouper loads and their
per-dictionary progress (Load ABS DRG Update File, Grouper Load Status)."""

from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class GrouperWebVersion(Base):
    """A grouper version offered for download ("Grouper Versions Found on WEB"; bounded)."""

    __tablename__ = "grouper_web_versions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    mnemonic: Mapped[str] = mapped_column(String(8), unique=True, nullable=False)
    # Newest first, as the WEB list shows them.
    position: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    code_set: Mapped[str] = mapped_column(String(8), nullable=False)
    effective_date: Mapped[date] = mapped_column(Date, nullable=False)


class GrouperLoad(Base):
    """One run of Load ABS DRG Update File for a grouper version (growing)."""

    __tablename__ = "grouper_loads"
    __table_args__ = (Index("ix_grouper_loads_version_started", "grouper_version_id", "started_at", "id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    # Grouper Version Dictionary entry.
    # Grouper Version Dictionary entry.
    grouper_version_id: Mapped[int] = mapped_column(
        ForeignKey("dictionary_entries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    user_id: Mapped[int] = mapped_column(ForeignKey("staff_users.id"), nullable=False, index=True)
    started_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)
    ended_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    # Complete, Incomplete, Downloaded
    status: Mapped[str] = mapped_column(String(16), nullable=False)
    download_programs: Mapped[bool] = mapped_column(Boolean, nullable=False)
    load_programs: Mapped[bool] = mapped_column(Boolean, nullable=False)
    download_instructions: Mapped[bool] = mapped_column(Boolean, nullable=False)
    load_gems: Mapped[bool] = mapped_column(Boolean, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    dictionaries: Mapped[list["GrouperLoadDictionary"]] = relationship(
        back_populates="load", cascade="all, delete-orphan", order_by="GrouperLoadDictionary.position"
    )


class GrouperLoadDictionary(Base):
    """Progress of one grouper dictionary within a load (a handful per load)."""

    __tablename__ = "grouper_load_dictionaries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    load_id: Mapped[int] = mapped_column(ForeignKey("grouper_loads.id", ondelete="CASCADE"), nullable=False, index=True)
    position: Mapped[int] = mapped_column(Integer, nullable=False)
    dictionary_name: Mapped[str] = mapped_column(String(60), nullable=False)
    # Complete, Not Loaded, Not Available
    status: Mapped[str] = mapped_column(String(16), nullable=False)
    last_code_loaded: Mapped[str] = mapped_column(String(40), nullable=False, default="")
    codes_loaded: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    codes_in_file: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    load: Mapped[GrouperLoad] = relationship(back_populates="dictionaries")

