from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import update
from sqlalchemy.exc import IntegrityError

from database import get_db
from models import Event, Ticket, TicketCategory, User
from schemas import ReservationCreate
from dependencies import get_current_participant

from schemas import ReservationCreate, ReservationResponse
from qr_security import generate_qr_token

router = APIRouter(prefix="/events", tags=["Reservations"])

# =====================================
# 1. RESERVE A TICKET
# =====================================


@router.post(
    "/{event_id}/reservations",
    response_model=ReservationResponse,
    status_code=status.HTTP_201_CREATED,
)
def reserve_ticket(
    event_id: int,
    reservation_data: ReservationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_participant),
):

    # 1. Check that the event exists and is published
    event = (
        db.query(Event)
        .filter(Event.id == event_id, Event.status == "published")
        .first()
    )

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Event not found"
        )

    # 2. Check if this participant already has a ticket
    existing_ticket = (
        db.query(Ticket)
        .filter(Ticket.user_id == current_user.id, Ticket.event_id == event_id)
        .first()
    )

    if existing_ticket:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already have a ticket for this event",
        )

    # 3. Check that the category belongs to this event
    category = (
        db.query(TicketCategory)
        .filter(
            TicketCategory.id == reservation_data.category_id,
            TicketCategory.event_id == event_id,
        )
        .first()
    )

    if category is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Ticket category not found"
        )

    # 4. Atomically reserve one available place
    result = db.execute(
        update(TicketCategory)
        .where(
            TicketCategory.id == category.id,
            TicketCategory.reserved_count < TicketCategory.capacity,
        )
        .values(reserved_count=TicketCategory.reserved_count + 1)
    )

    if result.rowcount != 1:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This ticket category is sold out",
        )

    # 5. Create the ticket
    new_ticket = Ticket(
        user_id=current_user.id,
        event_id=event_id,
        category_id=category.id,
        token_id=str(uuid4()),
        status="VALID",
    )

    db.add(new_ticket)

    # 6. Save the reservation
    try:
        db.commit()
        db.refresh(new_ticket)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already have a ticket for this event",
        )

        # Generate signed QR token
    qr_token = generate_qr_token(new_ticket.token_id)

    return {
        "ticket_id": new_ticket.id,
        "status": new_ticket.status,
        "qr_token": qr_token,
    }
