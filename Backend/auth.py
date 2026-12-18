from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import User
from schemas import LoginSchema, RegisterSchema, UserResponse
from security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["Authentication"])


# REGISTER: create a new participant account
@router.post(
    "/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED
)
def register(user_data: RegisterSchema, db: Session = Depends(get_db)):

    # Check if this email already exists
    existing_user = db.query(User).filter(User.email == str(user_data.email)).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered"
        )

    # Create the new user
    new_user = User(
        name=user_data.name,
        email=str(user_data.email),
        password_hash=hash_password(user_data.password),
        role="participant",
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


# LOGIN: verify credentials and return a JWT token
@router.post("/login")
def login(login_data: LoginSchema, db: Session = Depends(get_db)):

    # Find the user by email
    user = db.query(User).filter(User.email == str(login_data.email)).first()

    # Check email and password
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create the login token
    token = create_access_token(user.id, user.role)

    return {
    "access_token": token,
    "token_type": "bearer",
    "role": user.role,
    "user": {
        "id": user.id,
        "name": user.name,
        "email": user.email
    }
}
