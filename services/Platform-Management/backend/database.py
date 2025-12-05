from motor.motor_asyncio import AsyncIOMotorClient
import os

# MongoDB connection
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = "spotlight_platform"

# Global database instance
_database = None

def get_database():
    """Get database instance"""
    global _database
    if _database is None:
        client = AsyncIOMotorClient(MONGODB_URL)
        _database = client[DATABASE_NAME]
    return _database

async def init_database():
    """Initialize database with sample data"""
    db = get_database()
    
    # Create indexes
    await db.events.create_index("title")
    await db.events.create_index("startAt")
    await db.ticket_types.create_index("event_id")
    await db.reservations.create_index("reservation_id")
    await db.reservations.create_index("expires_at")
    
    # Check if we already have data
    events_count = await db.events.count_documents({})
    if events_count > 0:
        return  # Data already exists
    
    # Insert sample events
    sample_events = [
        {
            "_id": "111111111111111111111111",
            "title": "Indie Music Festival",
            "description": "Join us for an unforgettable night of live music featuring top indie artists from around the world.",
            "date": "2025-11-01",
            "time": "18:00",
            "venue": "Sunset Park Amphitheater",
            "location": "Austin, TX",
            "image": "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800&q=80",
            "price": 95.0,
            "capacity": 5000,
            "category": "Music",
            "organizerId": "org-core-1",
            "organizerName": "Spotlight Live",
            "ticketsSold": 3250
        },
        {
            "_id": "222222222222222222222222",
            "title": "Tech Innovation Summit",
            "description": "Connect with industry leaders and explore cutting-edge technologies.",
            "date": "2025-12-15",
            "time": "09:00",
            "venue": "Aurora Convention Center",
            "location": "San Francisco, CA",
            "image": "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&q=80",
            "price": 299.0,
            "capacity": 2000,
            "category": "Technology",
            "organizerId": "org-core-2",
            "organizerName": "FutureTech Labs",
            "ticketsSold": 1575
        },
        {
            "_id": "333333333333333333333333",
            "title": "Contemporary Art Exhibition",
            "description": "Explore breathtaking works from emerging and established artists.",
            "date": "2025-10-20",
            "time": "10:00",
            "venue": "Modern Art Gallery",
            "location": "Los Angeles, CA",
            "image": "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&q=80",
            "price": 25.0,
            "capacity": 500,
            "category": "Art",
            "organizerId": "org-core-3",
            "organizerName": "Gallery Arts Co.",
            "ticketsSold": 342
        }
    ]
    
    # Convert string IDs to ObjectIds
    from bson import ObjectId
    for event in sample_events:
        event["_id"] = ObjectId(event["_id"])
    
    await db.events.insert_many(sample_events)
    
    # Insert sample ticket types
    sample_ticket_types = [
        {
            "event_id": "111111111111111111111111",
            "name": "General Admission",
            "price": 8999,  # €89.99 in cents
            "currency": "EUR",
            "available": 100
        },
        {
            "event_id": "111111111111111111111111", 
            "name": "VIP Pass",
            "price": 14999,  # €149.99 in cents
            "currency": "EUR",
            "available": 50
        },
        {
            "event_id": "222222222222222222222222",
            "name": "Early Bird",
            "price": 19999,  # €199.99 in cents
            "currency": "EUR",
            "available": 200
        },
        {
            "event_id": "222222222222222222222222",
            "name": "Standard",
            "price": 29999,  # €299.99 in cents
            "currency": "EUR", 
            "available": 300
        },
        {
            "event_id": "333333333333333333333333",
            "name": "Museum Pass",
            "price": 2500,  # €25.00 in cents
            "currency": "EUR",
            "available": 150
        }
    ]
    
    # Convert event_id strings to ObjectIds
    for ticket_type in sample_ticket_types:
        ticket_type["event_id"] = ObjectId(ticket_type["event_id"])
        ticket_type["_id"] = ObjectId()
    
    await db.ticket_types.insert_many(sample_ticket_types)
    
    print("Database initialized with sample data")

