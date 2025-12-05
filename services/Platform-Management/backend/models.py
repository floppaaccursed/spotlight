from pydantic import BaseModel, Field
from typing import List, Optional


class EventBase(BaseModel):
    title: str = Field(..., description="Event title")
    description: str = Field(..., description="Event description")
    date: str = Field(..., description="Event calendar date (YYYY-MM-DD)")
    time: str = Field(..., description="Event start time (HH:MM)")
    venue: str = Field(..., description="Venue name")
    location: str = Field(..., description="City/region of the event")
    image: Optional[str] = Field(None, description="Hero image URL or data URI")
    price: float = Field(..., ge=0, description="Ticket price in USD")
    capacity: int = Field(..., ge=1, description="Maximum attendees")
    category: str = Field(..., description="Event category label")


class Event(EventBase):
    id: str = Field(..., description="Event ID")
    organizerId: str = Field(..., description="Organizer user ID")
    organizerName: str = Field(..., description="Organizer display name")
    ticketsSold: int = Field(0, ge=0, description="Tickets sold so far")


class CreateEventRequest(EventBase):
    pass


class TicketType(BaseModel):
    id: str = Field(..., description="Ticket type ID")
    name: str = Field(..., description="Ticket type name")
    price: int = Field(..., ge=0, description="Price in cents")
    currency: str = Field("EUR", description="Currency code")
    available: Optional[int] = Field(None, description="Available tickets")


class EventResponse(BaseModel):
    items: List[Event] = Field(..., description="List of events")
    page: int = Field(..., description="Current page number")
    per_page: int = Field(..., description="Items per page")


class TicketReservation(BaseModel):
    ticketTypeId: str = Field(..., description="Ticket type ID")
    quantity: int = Field(..., ge=1, description="Number of tickets to reserve")


class ReservationResponse(BaseModel):
    reservedId: str = Field(..., description="Reservation ID")
    expiresAt: str = Field(..., description="Reservation expiration time")
    remaining: int = Field(..., description="Remaining tickets after reservation")


class Problem(BaseModel):
    type: str = Field(..., description="Problem type URI")
    title: str = Field(..., description="Problem title")
    status: int = Field(..., description="HTTP status code")
    detail: str = Field(..., description="Problem detail")

