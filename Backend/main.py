
from fastapi import FastAPI
from reservations import router as reservations_router
from auth import router as auth_router
from events import router as events_router
from tickets import router as tickets_router
app = FastAPI(
    title="EventCheck API",
    description="Student Event Ticketing and QR Access Control",
    version="1.0.0"
)

# Authentication routes
app.include_router(auth_router)

# Event management routes
app.include_router(events_router)
app.include_router(reservations_router)
app.include_router(tickets_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to EventCheck API!"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "EventCheck"
    }
