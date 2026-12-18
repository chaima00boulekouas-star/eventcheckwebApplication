from datetime import datetime, timezone

import pytest
from sqlalchemy.exc import IntegrityError

from models import User, Event, TicketCategory, Ticket


def create_user(db, role="organizer"):
    user = User(
        name="Test User",
        email="test@example.com",
        password_hash="hashed_password",
        role=role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def create_event(db):
    user = create_user(db)

    event = Event(
        organizer_id=user.id,
        title="Test Event",
        description="Testing event",
        starts_at=datetime.now(timezone.utc),
        location="Bejaia",
        is_outdoor=False,
        status="draft",
    )

    db.add(event)
    db.commit()
    db.refresh(event)
    return event, user


# TEST 1: Create a valid user
def test_create_user(db_session):
    user = create_user(db_session)

    assert user.id is not None
    assert user.email == "test@example.com"


# TEST 2: Reject an invalid user role
def test_invalid_user_role(db_session):
    user = User(
        name="Bad User",
        email="bad@example.com",
        password_hash="password",
        role="admin",
    )

    db_session.add(user)

    with pytest.raises(IntegrityError):
        db_session.commit()


# TEST 3: Reject negative ticket capacity
def test_negative_capacity(db_session):
    event, _ = create_event(db_session)

    category = TicketCategory(
        event_id=event.id,
        name="VIP",
        capacity=-5,
        reserved_count=0,
    )

    db_session.add(category)

    with pytest.raises(IntegrityError):
        db_session.commit()


# TEST 4: Reject reserved tickets above capacity
def test_reserved_count_above_capacity(db_session):
    event, _ = create_event(db_session)

    category = TicketCategory(
        event_id=event.id,
        name="Standard",
        capacity=10,
        reserved_count=15,
    )

    db_session.add(category)

    with pytest.raises(IntegrityError):
        db_session.commit()


# TEST 5: Reject duplicate category names in one event
def test_duplicate_category(db_session):
    event, _ = create_event(db_session)

    category1 = TicketCategory(
        event_id=event.id,
        name="VIP",
        capacity=10,
        reserved_count=0,
    )

    category2 = TicketCategory(
        event_id=event.id,
        name="VIP",
        capacity=20,
        reserved_count=0,
    )

    db_session.add_all([category1, category2])

    with pytest.raises(IntegrityError):
        db_session.commit()


# TEST 6: Reject two tickets for the same user and event
def test_duplicate_ticket(db_session):
    event, user = create_event(db_session)

    category = TicketCategory(
        event_id=event.id,
        name="Standard",
        capacity=10,
        reserved_count=0,
    )

    db_session.add(category)
    db_session.commit()
    db_session.refresh(category)

    ticket1 = Ticket(
        user_id=user.id,
        event_id=event.id,
        category_id=category.id,
        token_id="token-001",
    )

    ticket2 = Ticket(
        user_id=user.id,
        event_id=event.id,
        category_id=category.id,
        token_id="token-002",
    )

    db_session.add_all([ticket1, ticket2])

    with pytest.raises(IntegrityError):
        db_session.commit()
