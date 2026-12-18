
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from auth import router as auth_router
from events import router as events_router
from reservations import router as reservations_router
from tickets import router as tickets_router
from dashboard import router as dashboard_router

app = FastAPI(
    title="EventCheck API",
    description="Student Event Ticketing and QR Access Control",
    version="1.0.0",
)

# Allow Maria's React frontend to communicate with FastAPI
frontend_url = os.getenv("FRONTEND_URL", "")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(events_router)
app.include_router(reservations_router)
app.include_router(tickets_router)
app.include_router(dashboard_router)


@app.get("/")
def home():
    return {"message": "Welcome to EventCheck API!"}


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "EventCheck"
    }
