
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import update

from database import get_db
from models import Ticket, Event, User
from schemas import ScanRequest, ScanResponse
from dependencies import get_current_organizer
from qr_security import verify_qr_token

router = APIRouter(
    prefix="/tickets",
    tags=["QR Scanning"]
)


# =====================================
# 1. VALIDATE AND SCAN QR TICKET
# =====================================

@router.post(
    "/validate",
    response_model=ScanResponse
)
def validate_ticket(
    scan_data: ScanRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_organizer)
):

    # 1. Verify the QR signature
    token_id = verify_qr_token(scan_data.qr_token)

    if token_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid QR signature"
        )

    # 2. Find the ticket
    ticket = db.query(Ticket).filter(
        Ticket.token_id == token_id
    ).first()

    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    # 3. Find the event
    event = db.query(Event).filter(
        Event.id == ticket.event_id
    ).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # 4. Check event ownership
    if event.organizer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot scan tickets for another organizer's event"
        )

    # 5. Check if ticket was already used
    if ticket.status == "USED":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={
                "result": "already_used",
                "status": ticket.status,
                "scanned_at": (
                    ticket.scanned_at.isoformat()
                    if ticket.scanned_at else None
                )
            }
        )

    if ticket.status != "VALID":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This ticket is not valid"
        )

    # 6. Get current time
    scan_time = datetime.now(timezone.utc)

    # 7. Atomically change VALID to USED
    result = db.execute(
        update(Ticket)
        .where(
            Ticket.id == ticket.id,
            Ticket.status == "VALID"
        )
        .values(
            status="USED",
            scanned_at=scan_time
        )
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
                        ticket.scanned_at.isoformat()
                        if ticket.scanned_at else None
                    )
                }
            )

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ticket is no longer valid"
        )

    # 9. Save the scan
    db.commit()
    db.refresh(ticket)

    return {
        "result": "accepted",
        "status": ticket.status,
        "scanned_at": ticket.scanned_at
    }
