import asyncio
import os
import sys
import uuid
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional, Dict, Any

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import FastAPI, HTTPException, Depends, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from motor.motor_asyncio import AsyncIOMotorClient

from models import (
    Event,
    EventResponse,
    TicketReservation,
    ReservationResponse,
    CreateEventRequest,
)
from database import get_database, init_database

app = FastAPI(
    title="Spotlight - Platform Management API",
    version="1.0.0",
    description="Manage and retrieve event, venue, and ticket data for Spotlight.",
    openapi_url="/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://localhost:3000"],  # Frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()

BACKEND_DIR = Path(__file__).resolve().parent
TESTS_PATH = BACKEND_DIR / "tests"


async def run_startup_tests() -> None:
    """Execute pytest suite whenever the service boots."""
    if os.getenv("SKIP_STARTUP_TESTS") == "1":
        return

    env = os.environ.copy()
    env["SKIP_STARTUP_TESTS"] = "1"
    env.setdefault("SKIP_DB_INIT", "1")

    process = await asyncio.create_subprocess_exec(
        sys.executable,
        "-m",
        "pytest",
        str(TESTS_PATH),
        cwd=str(BACKEND_DIR),
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
        env=env,
    )
    stdout, stderr = await process.communicate()

    if stdout:
        print(stdout.decode(), end="")
    if stderr:
        print(stderr.decode(), end="", file=sys.stderr)

    if process.returncode != 0:
        raise RuntimeError("Startup tests failed. See log output above.")


# MongoDB connection
@app.on_event("startup")
async def startup_db_client():
    skip_db_init = os.getenv("SKIP_DB_INIT") == "1"
    if skip_db_init:
        app.mongodb_client = None
        app.mongodb = None
    else:
        app.mongodb_client = AsyncIOMotorClient(os.getenv("MONGODB_URL", "mongodb://localhost:27017"))
        app.mongodb = app.mongodb_client.spotlight_platform
        # Initialize database with sample data
        await init_database()

    await run_startup_tests()


@app.on_event("shutdown")
async def shutdown_db_client():
    client = getattr(app, "mongodb_client", None)
    if client:
        client.close()

# Dependency to get current user (simplified for now)
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    # In a real implementation, you would validate the JWT token here
    # For now, we'll just return a mock user
    return {
        "user_id": "user-123",
        "role": "attendee",
        "name": "Spotlight Organizer"
    }


def serialize_event(event_doc: Dict[str, Any]) -> dict:
    """Convert Mongo document to API response shape."""
    return {
        "id": str(event_doc["_id"]),
        "title": event_doc.get("title", ""),
        "description": event_doc.get("description", ""),
        "date": event_doc.get("date", ""),
        "time": event_doc.get("time", ""),
        "venue": event_doc.get("venue", ""),
        "location": event_doc.get("location", ""),
        "image": event_doc.get("image") or "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?w=800&q=80",
        "price": float(event_doc.get("price", 0)),
        "capacity": int(event_doc.get("capacity", 0)),
        "category": event_doc.get("category", "General"),
        "organizerId": event_doc.get("organizerId", "unknown"),
        "organizerName": event_doc.get("organizerName", "Unknown Organizer"),
        "ticketsSold": int(event_doc.get("ticketsSold", 0)),
    }


def parse_object_id(value: str) -> ObjectId:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(status_code=400, detail="Invalid event ID format")

# Routes
@app.get("/v1/events", response_model=EventResponse)
async def list_events(
    q: Optional[str] = Query(None, description="Filter events by name or keyword"),
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page"),
    current_user: dict = Depends(get_current_user)
):
    """List available events with pagination and search"""
    db = get_database()
    
    # Build filter query
    filter_query = {}
    if q:
        filter_query["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}}
        ]
    
    # Calculate skip value for pagination
    skip = (page - 1) * per_page
    
    # Get events from database
    events_cursor = db.events.find(filter_query).skip(skip).limit(per_page)
    events = await events_cursor.to_list(length=per_page)
    serialized_events = [Event(**serialize_event(event)) for event in events]

    return EventResponse(
        items=serialized_events,
        page=page,
        per_page=per_page
    )

@app.get("/v1/events/{event_id}")
async def get_event(
    event_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get event details including ticket types"""
    db = get_database()
    
    event_object_id = parse_object_id(event_id)
    
    # Get event
    event_doc = await db.events.find_one({"_id": event_object_id})
    if not event_doc:
        raise HTTPException(status_code=404, detail="Event not found")
    
    # Get ticket types for this event
    ticket_types_cursor = db.ticket_types.find({"event_id": event_object_id})
    ticket_types = await ticket_types_cursor.to_list(length=None)
    
    for ticket_type in ticket_types:
        ticket_type["id"] = str(ticket_type["_id"])
        del ticket_type["_id"]
        if "event_id" in ticket_type:
            ticket_type["event_id"] = str(ticket_type["event_id"])
    
    return {
        "event": serialize_event(event_doc),
        "ticketTypes": ticket_types
    }


@app.post("/v1/events", response_model=Event, status_code=status.HTTP_201_CREATED)
async def create_event(
    new_event: CreateEventRequest,
    current_user: dict = Depends(get_current_user)
):
    """Create a new event that will be visible in the catalog."""
    db = get_database()

    event_doc = {
        "_id": ObjectId(),
        "title": new_event.title,
        "description": new_event.description,
        "date": new_event.date,
        "time": new_event.time,
        "venue": new_event.venue,
        "location": new_event.location,
        "image": new_event.image,
        "price": float(new_event.price),
        "capacity": int(new_event.capacity),
        "category": new_event.category,
        "organizerId": current_user["user_id"],
        "organizerName": current_user.get("name", "Spotlight Organizer"),
        "ticketsSold": 0,
        "createdAt": datetime.utcnow()
    }

    await db.events.insert_one(event_doc)
    return serialize_event(event_doc)

@app.post("/v1/events/{event_id}/reserve", response_model=ReservationResponse)
async def reserve_tickets(
    event_id: str,
    reservation: TicketReservation,
    current_user: dict = Depends(get_current_user)
):
    """Reserve tickets for an event"""
    db = get_database()
    
    event_object_id = parse_object_id(event_id)
    
    # Check if event exists
    event = await db.events.find_one({"_id": event_object_id})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    # Get ticket type
    ticket_type = await db.ticket_types.find_one({
        "_id": parse_object_id(reservation.ticketTypeId),
        "event_id": event_object_id
    })
    if not ticket_type:
        raise HTTPException(status_code=404, detail="Ticket type not found")
    
    # Check availability (simplified - in real implementation, use atomic operations)
    available = ticket_type.get("available", 0)
    if available < reservation.quantity:
        raise HTTPException(
            status_code=409,
            detail=f"Only {available} tickets left for type {reservation.ticketTypeId}"
        )
    
    # Create reservation
    reservation_id = str(uuid.uuid4())
    expires_at = datetime.utcnow() + timedelta(minutes=15)  # 15-minute reservation window
    
    reservation_doc = {
        "_id": ObjectId(),
        "reservation_id": reservation_id,
        "event_id": event_id,
        "ticket_type_id": reservation.ticketTypeId,
        "user_id": current_user["user_id"],
        "quantity": reservation.quantity,
        "expires_at": expires_at,
        "status": "reserved",
        "created_at": datetime.utcnow()
    }
    
    await db.reservations.insert_one(reservation_doc)
    
    # Update available count (simplified - use atomic operations in production)
    await db.ticket_types.update_one(
        {"_id": parse_object_id(reservation.ticketTypeId)},
        {"$inc": {"available": -reservation.quantity}}
    )
    
    return ReservationResponse(
        reservedId=reservation_id,
        expiresAt=expires_at.isoformat() + "Z",
        remaining=available - reservation.quantity
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
