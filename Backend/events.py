
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import Event, TicketCategory, User
from schemas import EventCreate, EventResponse, EventUpdate
from dependencies import (
    get_current_user,
    get_current_organizer,
    get_owned_event
)

router = APIRouter(prefix="/events", tags=["Events"])


# =====================================
# 1. CREATE EVENT (ORGANIZER ONLY)
# =====================================

@router.post(
    "",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED
)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_organizer)
):

    # Create the event
    new_event = Event(
        organizer_id=current_user.id,
        title=event_data.title,
        description=event_data.description,
        starts_at=event_data.starts_at,
        location=event_data.location,
        is_outdoor=event_data.is_outdoor,
        status="published"
    )

    # Create its ticket categories
    for category_data in event_data.categories:
        new_category = TicketCategory(
            name=category_data.name,
            capacity=category_data.capacity,
            reserved_count=0
        )

        new_event.categories.append(new_category)

    # Save everything in the database
    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


# =====================================
# 2. LIST PUBLISHED EVENTS
# =====================================

@router.get(
    "",
    response_model=list[EventResponse]
)
def list_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    events = db.query(Event).filter(
        Event.status == "published"
    ).order_by(Event.starts_at.asc()).all()

    return events


# =====================================
# 3. GET EVENT DETAILS
# =====================================

@router.get(
    "/{event_id}",
    response_model=EventResponse
)
def get_event_details(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # Draft events are visible only to their organizer
    if event.status != "published":
        if (
            current_user.role != "organizer"
            or event.organizer_id != current_user.id
        ):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found"
            )

    return event



# =====================================
# 4. UPDATE EVENT (OWNER ONLY)
# =====================================

@router.patch(
    "/{event_id}",
    response_model=EventResponse
)
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    event: Event = Depends(get_owned_event)
):

    update_data = event_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        if value is None and field != "description":
            continue

        setattr(event, field, value)

    db.commit()
    db.refresh(event)

    return event


