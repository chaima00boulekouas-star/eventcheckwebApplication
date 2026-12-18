
from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from database import get_db
from dependencies import get_current_organizer
from models import Event, Ticket, User

router = APIRouter(
    prefix="/organizer",
    tags=["Organizer Dashboard"]
)


@router.get("/dashboard")
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_organizer)
):

    # Get all events belonging to the logged-in organizer
    events = (
        db.query(Event)
        .filter(Event.organizer_id == current_user.id)
        .order_by(Event.starts_at.desc())
        .all()
    )

    event_ids = [event.id for event in events]

    # Count all events
    total_events = len(events)

    # Count upcoming published events
    now = datetime.now(timezone.utc)

    upcoming_events = sum(
        1 for event in events
        if event.status == "published"
        and event.starts_at.replace(tzinfo=timezone.utc) >= now
    )

    # Count distinct participants with tickets for this organizer's events
    registered_participants = 0
    tickets_scanned = 0

    if event_ids:

        registered_participants = (
            db.query(func.count(func.distinct(Ticket.user_id)))
            .filter(Ticket.event_id.in_(event_ids))
            .scalar()
        ) or 0

        tickets_scanned = (
            db.query(func.count(Ticket.id))
            .filter(
                Ticket.event_id.in_(event_ids),
                Ticket.status == "USED"
            )
            .scalar()
        ) or 0

    # Get the three most recent events
    recent_events = []

    for event in events[:3]:

        attendees = (
            db.query(func.count(Ticket.id))
            .filter(Ticket.event_id == event.id)
            .scalar()
        ) or 0

        recent_events.append({
            "id": event.id,
            "name": event.title,
            "date": event.starts_at.isoformat(),
            "location": event.location,
            "attendees": attendees,
            "status": event.status
        })

    return {
        "total_events": total_events,
        "registered_participants": registered_participants,
        "tickets_scanned": tickets_scanned,
        "upcoming_events": upcoming_events,
        "recent_events": recent_events
    }
