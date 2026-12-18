from datetime import datetime, timedelta, timezone

import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from dependencies import (
    get_current_organizer,
    get_current_user,
    get_optional_current_user,
    get_owned_event,
)
from models import Event, TicketCategory, User
from schemas import EventCreate, EventResponse, EventUpdate
from weather_service import get_weather_forecast

router = APIRouter(prefix="/events", tags=["Events"])


# =====================================
# 1. CREATE EVENT (ORGANIZER ONLY)
# =====================================


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_organizer),
):

    # Create the event
    new_event = Event(
        organizer_id=current_user.id,
        title=event_data.title,
        description=event_data.description,
        starts_at=event_data.starts_at,
        location=event_data.location,
        is_outdoor=event_data.is_outdoor,
        status="published",
    )

    # Create its ticket categories
    for category_data in event_data.categories:
        new_category = TicketCategory(
            name=category_data.name, capacity=category_data.capacity, reserved_count=0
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



@router.get("", response_model=list[EventResponse])
def list_events(
    db: Session = Depends(get_db)
):
    events = (
        db.query(Event)
        .filter(Event.status == "published")
        .order_by(Event.starts_at.asc())
        .all()
    )

    return events



# =====================================
# 3. GET EVENT DETAILS
# =====================================



@router.get("/{event_id}", response_model=EventResponse)
def get_event_details(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    # Published events are public
    if event.status == "published":
        return event

    # Draft events are visible only to their organizer
    if (
        current_user is None
        or current_user.role != "organizer"
        or event.organizer_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    return event



# =====================================
# 4. UPDATE EVENT (OWNER ONLY)
# =====================================


@router.patch("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    event: Event = Depends(get_owned_event),
):

    update_data = event_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        if value is None and field != "description":
            continue

        setattr(event, field, value)

    db.commit()
    db.refresh(event)

    return event


# =====================================
# 5. GET WEATHER FOR OUTDOOR EVENTS
# =====================================


@router.get("/{event_id}/weather")
def get_event_weather(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    # 1. Find the event
    event = (
        db.query(Event)
        .filter(Event.id == event_id, Event.status == "published")
        .first()
    )

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Event not found"
        )

    # 2. Check if event is outdoor
    if not event.is_outdoor:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Weather is only available for outdoor events",
        )

    # 3. Check event date
    today = datetime.now(timezone.utc).date()
    event_date = event.starts_at.date()

    if event_date < today or event_date > today + timedelta(days=7):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Weather is available only for events within 7 days",
        )

    # 4. Get weather forecast
    try:
        forecast = get_weather_forecast(event.location, event_date)

    except ValueError as error:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(error))

    except httpx.HTTPError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Weather service is temporarily unavailable",
        )

    return forecast
