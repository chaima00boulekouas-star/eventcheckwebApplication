
from fastapi import FastAPI

app = FastAPI(
    title="EventCheck API",
    description="Student Event Ticketing and QR Access Control",
    version="1.0.0"
)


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
