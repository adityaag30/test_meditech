"""Bounded reference catalogs shared by many screens: facilities, staff. Grouper versions are
entries of the Grouper Version Dictionary (`app.services.reference_service.grouper_versions`)."""

from __future__ import annotations

from sqlalchemy import Boolean, Integer, String, false
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Facility(Base):
    """MIS Facility dictionary row (bounded: one row per facility of the health system)."""

    __tablename__ = "facilities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    mnemonic: Mapped[str] = mapped_column(String(16), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    him_dept: Mapped[str] = mapped_column(String(16), nullable=False)
    acct_prefix: Mapped[str] = mapped_column(String(4), nullable=False)
    active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    # Inpatient hospital (not a clinic, lab or legacy facility): the abstracting lookups list only these.
    is_hospital: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, server_default=false())


class StaffUser(Base):
    """Signed-on staff member (coder, HIM user, system account)."""

    __tablename__ = "staff_users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    mnemonic: Mapped[str] = mapped_column(String(16), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    initials: Mapped[str] = mapped_column(String(4), nullable=False)
    is_provider: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    default_device: Mapped[str] = mapped_column(String(24), nullable=False)
