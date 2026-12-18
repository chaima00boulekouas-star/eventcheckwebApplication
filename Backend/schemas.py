from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field

# =====================================
# 1. USER SCHEMAS
# =====================================


class RegisterSchema(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class OrganizerRegisterSchema(RegisterSchema):
    invite_code: str = Field(min_length=1, max_length=128)

class LoginSchema(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str

    model_config = ConfigDict(from_attributes=True)


# =====================================
# 2. TICKET CATEGORY SCHEMAS
# =====================================


class CategoryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=50)
    capacity: int = Field(gt=0)


class CategoryResponse(BaseModel):
    id: int
    name: str
    capacity: int
    reserved_count: int

    model_config = ConfigDict(from_attributes=True)


# =====================================
# 3. EVENT SCHEMAS
# =====================================


class EventCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str | None = None
    starts_at: datetime
    location: str = Field(min_length=2, max_length=255)
    is_outdoor: bool = False
    categories: list[CategoryCreate] = Field(min_length=1)


class EventResponse(BaseModel):
    id: int
    organizer_id: int
    title: str
    description: str | None
    starts_at: datetime
    location: str
    is_outdoor: bool
    status: str
    categories: list[CategoryResponse] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


# =====================================
# 4. RESERVATION SCHEMAS
# =====================================


class ReservationCreate(BaseModel):
    category_id: int = Field(gt=0)


class TicketResponse(BaseModel):
    id: int
    event_id: int
    category_id: int
    status: str

    model_config = ConfigDict(from_attributes=True)


class ReservationResponse(BaseModel):
    ticket_id: int
    status: str
    qr_token: str


# =====================================
# 5. QR SCAN SCHEMAS
# =====================================


class ScanRequest(BaseModel):
    qr_token: str = Field(min_length=1)


class ScanResponse(BaseModel):
    result: str
    status: str
    scanned_at: datetime


# =====================================
# 6. EVENT UPDATE SCHEMA
# =====================================


class EventUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    description: str | None = None
    starts_at: datetime | None = None
    location: str | None = Field(default=None, min_length=2, max_length=255)
    is_outdoor: bool | None = None
