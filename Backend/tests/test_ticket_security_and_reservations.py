
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from models import Event, Ticket, TicketCategory, User
from qr_security import generate_qr_token
from security import create_access_token


# =====================================
# HELPER FUNCTIONS
# =====================================

def create_test_user(db_session, role, email):
    user = User(
        name=f"Test {role}",
        email=email,
        password_hash="test-password-hash",
        role=role,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


def create_test_event(db_session, organizer, capacity=5, reserved_count=0):
    event = Event(
        organizer_id=organizer.id,
        title="Test Event",
        description="Event for automated tests",
        starts_at=datetime.now(timezone.utc) + timedelta(days=1),
        location="Algeria",
        is_outdoor=False,
        status="published",
    )

    category = TicketCategory(
        name="Standard",
        capacity=capacity,
        reserved_count=reserved_count,
    )

    event.categories.append(category)
    db_session.add(event)
    db_session.commit()
    db_session.refresh(event)
    db_session.refresh(category)

    return event, category


def create_test_ticket(db_session, participant, event, category):
    ticket = Ticket(
        user_id=participant.id,
        event_id=event.id,
        category_id=category.id,
        token_id=str(uuid4()),
        status="VALID",
    )
    db_session.add(ticket)
    db_session.commit()
    db_session.refresh(ticket)
    return ticket


def auth_headers(user):
    token = create_access_token(user.id, user.role)
    return {"Authorization": f"Bearer {token}"}


# =====================================
# 1. VALID QR SIGNATURE IS ACCEPTED
# =====================================

def test_valid_qr_signature_is_accepted(client, db_session):
    organizer = create_test_user(
        db_session, "organizer", "organizer1@example.com"
    )
    participant = create_test_user(
        db_session, "participant", "participant1@example.com"
    )
    event, category = create_test_event(db_session, organizer)
    ticket = create_test_ticket(db_session, participant, event, category)

    qr_token = generate_qr_token(ticket.token_id)

    response = client.post(
        "/tickets/validate",
        json={"qr_token": qr_token},
        headers=auth_headers(organizer),
    )

    assert response.status_code == 200
    assert response.json()["result"] == "accepted"
    assert response.json()["status"] == "USED"


# =====================================
# 2. MODIFIED QR SIGNATURE IS REJECTED
# =====================================

def test_modified_qr_signature_is_rejected(client, db_session):
    organizer = create_test_user(
        db_session, "organizer", "organizer2@example.com"
    )
    participant = create_test_user(
        db_session, "participant", "participant2@example.com"
    )
    event, category = create_test_event(db_session, organizer)
    ticket = create_test_ticket(db_session, participant, event, category)

    valid_token = generate_qr_token(ticket.token_id)
    modified_token = valid_token.rsplit(".", 1)[0] + ".modifiedsignature"

    response = client.post(
        "/tickets/validate",
        json={"qr_token": modified_token},
        headers=auth_headers(organizer),
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid QR signature"


# =====================================
# 3. PARTICIPANT CANNOT SCAN A TICKET
# =====================================

def test_participant_cannot_scan_ticket(client, db_session):
    organizer = create_test_user(
        db_session, "organizer", "organizer3@example.com"
    )
    participant = create_test_user(
        db_session, "participant", "participant3@example.com"
    )
    event, category = create_test_event(db_session, organizer)
    ticket = create_test_ticket(db_session, participant, event, category)

    response = client.post(
        "/tickets/validate",
        json={"qr_token": generate_qr_token(ticket.token_id)},
        headers=auth_headers(participant),
    )

    assert response.status_code == 403


# =====================================
# 4. ORGANIZER CANNOT SCAN ANOTHER
#    ORGANIZER'S TICKET
# =====================================

def test_organizer_cannot_scan_another_organizers_ticket(
    client, db_session
):
    event_owner = create_test_user(
        db_session, "organizer", "owner@example.com"
    )
    other_organizer = create_test_user(
        db_session, "organizer", "other@example.com"
    )
    participant = create_test_user(
        db_session, "participant", "participant4@example.com"
    )

    event, category = create_test_event(db_session, event_owner)
    ticket = create_test_ticket(db_session, participant, event, category)

    response = client.post(
        "/tickets/validate",
        json={"qr_token": generate_qr_token(ticket.token_id)},
        headers=auth_headers(other_organizer),
    )

    assert response.status_code == 403


# =====================================
# 5. A TICKET CANNOT BE SCANNED TWICE
# =====================================

def test_ticket_cannot_be_scanned_twice(client, db_session):
    organizer = create_test_user(
        db_session, "organizer", "organizer5@example.com"
    )
    participant = create_test_user(
        db_session, "participant", "participant5@example.com"
    )
    event, category = create_test_event(db_session, organizer)
    ticket = create_test_ticket(db_session, participant, event, category)

    headers = auth_headers(organizer)
    qr_token = generate_qr_token(ticket.token_id)

    first_response = client.post(
        "/tickets/validate",
        json={"qr_token": qr_token},
        headers=headers,
    )

    second_response = client.post(
        "/tickets/validate",
        json={"qr_token": qr_token},
        headers=headers,
    )

    assert first_response.status_code == 200
    assert first_response.json()["result"] == "accepted"

    assert second_response.status_code == 409
    assert second_response.json()["detail"]["result"] == "already_used"


# =====================================
# 6. PARTICIPANT CANNOT RESERVE THE
#    SAME EVENT TWICE
# =====================================

def test_participant_cannot_reserve_same_event_twice(
    client, db_session
):
    organizer = create_test_user(
        db_session, "organizer", "organizer6@example.com"
    )
    participant = create_test_user(
        db_session, "participant", "participant6@example.com"
    )
    event, category = create_test_event(db_session, organizer)

    headers = auth_headers(participant)
    reservation_data = {"category_id": category.id}

    first_response = client.post(
        f"/events/{event.id}/reservations",
        json=reservation_data,
        headers=headers,
    )

    second_response = client.post(
        f"/events/{event.id}/reservations",
        json=reservation_data,
        headers=headers,
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409


# =====================================
# 7. SOLD-OUT CATEGORY REJECTS
#    ANOTHER RESERVATION
# =====================================

def test_sold_out_category_rejects_reservation(
    client, db_session
):
    organizer = create_test_user(
        db_session, "organizer", "organizer7@example.com"
    )
    participant = create_test_user(
        db_session, "participant", "participant7@example.com"
    )

    event, category = create_test_event(
        db_session,
        organizer,
        capacity=1,
        reserved_count=1,
    )

    response = client.post(
        f"/events/{event.id}/reservations",
        json={"category_id": category.id},
        headers=auth_headers(participant),
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "This ticket category is sold out"
