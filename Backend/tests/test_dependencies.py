import pytest

from fastapi import HTTPException

from models import User
from security import create_access_token
from dependencies import get_current_user, require_role

# =====================================
# 1. VALID JWT TOKEN
# =====================================


def test_valid_token_returns_user(client, db_session):
    client.post(
        "/auth/register",
        json={
            "name": "Sara",
            "email": "sara@example.com",
            "password": "password123",
        },
    )

    login = client.post(
        "/auth/login",
        json={
            "email": "sara@example.com",
            "password": "password123",
        },
    )

    token = login.json()["access_token"]

    user = get_current_user(
        token=token,
        db=db_session,
    )

    assert user.email == "sara@example.com"
    assert user.role == "participant"


# =====================================
# 2. INVALID JWT TOKEN
# =====================================


def test_invalid_token():
    with pytest.raises(HTTPException) as error:
        get_current_user(
            token="invalid-token",
            db=None,
        )

    assert error.value.status_code == 401


# =====================================
# 3. PARTICIPANT ROLE PERMISSION
# =====================================


def test_participant_role_allowed(db_session):
    user = User(
        name="Sara",
        email="sara@example.com",
        password_hash="test_hash",
        role="participant",
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    participant_checker = require_role("participant")

    result = participant_checker(current_user=user)

    assert result.id == user.id


# =====================================
# 4. ORGANIZER CANNOT USE PARTICIPANT ROLE
# =====================================


def test_organizer_rejected_from_participant_role(db_session):
    user = User(
        name="Ahmed",
        email="organizer@example.com",
        password_hash="test_hash",
        role="organizer",
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    participant_checker = require_role("participant")

    with pytest.raises(HTTPException) as error:
        participant_checker(current_user=user)

    assert error.value.status_code == 403
