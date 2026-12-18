
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from database import Base


# =====================================
# 1. USERS TABLE
# =====================================

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    __table_args__ = (
        CheckConstraint(
            "role IN ('organizer', 'participant')",
            name="check_user_role"
        ),
    )

    events = relationship("Event", back_populates="organizer")
    tickets = relationship("Ticket", back_populates="user")


# =====================================
# 2. EVENTS TABLE
# =====================================

class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    organizer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    starts_at = Column(DateTime(timezone=True), nullable=False)
    location = Column(String(255), nullable=False)
    is_outdoor = Column(Boolean, default=False)
    status = Column(String(20), default="draft", nullable=False)

    organizer = relationship("User", back_populates="events")
    categories = relationship(
        "TicketCategory",
        back_populates="event",
        cascade="all, delete-orphan"
    )
    tickets = relationship("Ticket", back_populates="event")


# =====================================
# 3. TICKET CATEGORIES TABLE
# =====================================

class TicketCategory(Base):
    __tablename__ = "ticket_categories"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(
        Integer,
        ForeignKey("events.id"),
        nullable=False
    )
    name = Column(String(50), nullable=False)
    capacity = Column(Integer, nullable=False)
    reserved_count = Column(Integer, default=0, nullable=False)

    __table_args__ = (
        UniqueConstraint(
            "event_id",
            "name",
            name="unique_category_per_event"
        ),
        CheckConstraint(
            "capacity >= 0",
            name="check_capacity"
        ),
        CheckConstraint(
            "reserved_count >= 0 AND reserved_count <= capacity",
            name="check_reserved_count"
        ),
    )

    event = relationship("Event", back_populates="categories")
    tickets = relationship("Ticket", back_populates="category")


# =====================================
# 4. TICKETS TABLE
# =====================================

class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )
    event_id = Column(
        Integer,
        ForeignKey("events.id"),
        nullable=False
    )
    category_id = Column(
        Integer,
        ForeignKey("ticket_categories.id"),
        nullable=False
    )
    token_id = Column(String(100), unique=True, nullable=False)
    status = Column(String(20), default="VALID", nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )
    scanned_at = Column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "event_id",
            name="one_ticket_per_user_per_event"
        ),
        CheckConstraint(
            "status IN ('VALID', 'USED', 'CANCELLED')",
            name="check_ticket_status"
        ),
    )

    user = relationship("User", back_populates="tickets")
    event = relationship("Event", back_populates="tickets")
    category = relationship("TicketCategory", back_populates="tickets")
