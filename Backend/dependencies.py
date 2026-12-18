
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from jose import JWTError

from database import get_db
from models import User, Event
from security import decode_access_token


# =====================================
# 1. GET TOKEN FROM REQUEST
# =====================================

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/login"
)


# =====================================
# 2. GET CURRENT LOGGED-IN USER
# =====================================

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = decode_access_token(token)

        user_id = payload.get("sub")

        if user_id is None:
            raise credentials_exception

        user_id = int(user_id)

    except (JWTError, ValueError, TypeError):
        raise credentials_exception

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if user is None:
        raise credentials_exception

    return user


# =====================================
# 3. CHECK USER ROLE
# =====================================

def require_role(required_role: str):

    def role_checker(
        current_user: User = Depends(get_current_user)
    ):

        if current_user.role != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to access this resource"
            )

        return current_user

    return role_checker


# =====================================
# 4. SHORTCUTS FOR EACH ROLE
# =====================================

get_current_organizer = require_role("organizer")

get_current_participant = require_role("participant")



# =====================================
# 5. CHECK EVENT OWNERSHIP
# =====================================

def get_owned_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_organizer)
):

    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    # Check if event exists
    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # Check if this organizer owns the event
    if event.organizer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot access another organizer's event"
        )

    return event

