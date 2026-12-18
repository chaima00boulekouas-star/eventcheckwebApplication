from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import update
from sqlalchemy.orm import Session

from database import get_db
from dependencies import get_current_organizer, get_current_participant
from models import Event, Ticket, TicketCategory, User
from qr_security import generate_qr_token, verify_qr_token
from schemas import ScanRequest, ScanResponse

router = APIRouter(prefix="/tickets", tags=["QR Scanning"])


# =====================================
# 1. VALIDATE AND SCAN QR TICKET
# =====================================


@router.post("/validate", response_model=ScanResponse)
def validate_ticket(
    scan_data: ScanRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_organizer),
):

    # 1. Verify the QR signature
    token_id = verify_qr_token(scan_data.qr_token)

    if token_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid QR signature"
        )

    # 2. Find the ticket
    ticket = db.query(Ticket).filter(Ticket.token_id == token_id).first()

    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Ticket not found"
        )

    # 3. Find the event
    event = db.query(Event).filter(Event.id == ticket.event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Event not found"
        )

    # 4. Check event ownership
    if event.organizer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot scan tickets for another organizer's event",
        )

    # 5. Check if ticket was already used
    if ticket.status == "USED":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={
                "result": "already_used",
                "status": ticket.status,
                "scanned_at": (
                    ticket.scanned_at.isoformat() if ticket.scanned_at else None
                ),
            },
        )

    if ticket.status != "VALID":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="This ticket is not valid"
        )

    # 6. Get current time
    scan_time = datetime.now(timezone.utc)

    # 7. Atomically change VALID to USED
    result = db.execute(
        update(Ticket)
        .where(Ticket.id == ticket.id, Ticket.status == "VALID")
        .values(status="USED", scanned_at=scan_time)
    )

    # 8. Handle simultaneous scans
    if result.rowcount != 1:
        db.rollback()

        db.refresh(ticket)

        if ticket.status == "USED":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={
                    "result": "already_used",
                    "status": ticket.status,
                    "scanned_at": (
                        ticket.scanned_at.isoformat() if ticket.scanned_at else None
                    ),
                },
            )

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Ticket is no longer valid"
        )

    # 9. Save the scan
    db.commit()
    db.refresh(ticket)

    return {
        "result": "accepted",
        "status": ticket.status,
        "scanned_at": ticket.scanned_at,
    }


# =====================================
# 2. GET THE CURRENT PARTICIPANT'S TICKETS
# =====================================

@router.get("/me/tickets")
def get_my_tickets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_participant),
):
    tickets = (
        db.query(Ticket)
        .filter(Ticket.user_id == current_user.id)
        .order_by(Ticket.created_at.desc())
        .all()
    )

    result = []

    for ticket in tickets:
        event = db.query(Event).filter(Event.id == ticket.event_id).first()
        category = (
            db.query(TicketCategory)
            .filter(TicketCategory.id == ticket.category_id)
            .first()
        )

        if event is None or category is None:
            continue

        result.append({
            "ticket_id": ticket.id,
            "event_id": event.id,
            "event_title": event.title,
            "category_name": category.name,
            "starts_at": event.starts_at,
            "location": event.location,
            "status": ticket.status,
            "qr_token": generate_qr_token(ticket.token_id),
        })

    return result
