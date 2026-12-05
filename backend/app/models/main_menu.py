"""Main Menu: launched menu items (Recent / Frequent) and the session context (facility, HIM dept)."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.reference import Facility


class MenuLaunch(Base):
    """One launch of a Main Menu routine by a user (growing: one row per launch)."""

    __tablename__ = "menu_launches"
    __table_args__ = (
        # Recent: newest launches of a user; Frequent: the same window grouped by item.
        Index("ix_menu_launches_user_launched", "user_id", "launched_at", "id"),
        Index("ix_menu_launches_user_item", "user_id", "item_key", "launched_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("staff_users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    item_key: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    launched_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, index=True)


class HimDepartment(Base):
    """HIM department (bounded: a handful per health system), chosen in the session prompt."""

    __tablename__ = "him_departments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    mnemonic: Mapped[str] = mapped_column(String(16), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)


class SessionContext(Base):
    """The signed-on user's facility / HIM department / time zone (bounded: one row per user)."""

    __tablename__ = "session_contexts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("staff_users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True
    )
    facility_id: Mapped[int] = mapped_column(
        ForeignKey("facilities.id"), nullable=False, index=True
    )
    him_department_id: Mapped[int] = mapped_column(
        ForeignKey("him_departments.id"), nullable=False, index=True
    )
    time_zone: Mapped[str] = mapped_column(String(40), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    facility: Mapped[Facility] = relationship(lazy="joined")
    him_department: Mapped[HimDepartment] = relationship(lazy="joined")
