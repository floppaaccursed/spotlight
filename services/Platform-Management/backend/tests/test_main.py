import os
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

import pytest
from bson import ObjectId
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main


class FakeCursor:
    def __init__(self, documents: List[Dict[str, Any]]):
        self._documents = documents
        self._skip = 0
        self._limit: Optional[int] = None

    def skip(self, value: int) -> "FakeCursor":
        self._skip = value
        return self

    def limit(self, value: int) -> "FakeCursor":
        self._limit = value
        return self

    async def to_list(self, length: Optional[int] = None) -> List[Dict[str, Any]]:
        limit = self._limit if self._limit is not None else length
        result = self._documents[self._skip :]
        if limit is not None:
            result = result[:limit]
        return [doc for doc in result]


def _matches(document: Dict[str, Any], criteria: Dict[str, Any]) -> bool:
    if not criteria:
        return True

    if "$or" in criteria:
        for option in criteria["$or"]:
            field, expression = next(iter(option.items()))
            if "$regex" in expression:
                pattern = expression["$regex"]
                value = (document.get(field) or "") if isinstance(document.get(field), str) else ""
                if pattern.lower() in value.lower():
                    return True
        return False

    for key, expected_value in criteria.items():
        if document.get(key) != expected_value:
            return False
    return True


class FakeCollection:
    def __init__(self, documents: Optional[List[Dict[str, Any]]] = None):
        self.documents: List[Dict[str, Any]] = documents or []

    def find(self, criteria: Dict[str, Any]):
        filtered = [doc for doc in self.documents if _matches(doc, criteria)]
        return FakeCursor(filtered)

    async def find_one(self, criteria: Dict[str, Any]):
        for doc in self.documents:
            if _matches(doc, criteria):
                return doc
        return None

    async def insert_one(self, document: Dict[str, Any]):
        self.documents.append(document)
        return type("InsertOneResult", (), {"inserted_id": document.get("_id")})

    async def insert_many(self, documents: List[Dict[str, Any]]):
        self.documents.extend(documents)

    async def update_one(self, criteria: Dict[str, Any], update: Dict[str, Any]):
        doc = await self.find_one(criteria)
        if not doc:
            return type("UpdateResult", (), {"modified_count": 0})

        if "$inc" in update:
            for key, value in update["$inc"].items():
                doc[key] = doc.get(key, 0) + value
        return type("UpdateResult", (), {"modified_count": 1})

    async def create_index(self, *_args, **_kwargs):
        return None

    async def count_documents(self, *_args, **_kwargs):
        return len(self.documents)


class FakeDatabase:
    def __init__(self):
        self.event_id = ObjectId()
        self.ticket_id = ObjectId()

        self.events = FakeCollection(
            [
                {
                    "_id": self.event_id,
                    "title": "Test Conference",
                    "description": "Deep dive into testing strategies.",
                    "date": "2025-01-01",
                    "time": "09:00",
                    "venue": "Hall A",
                    "location": "Remote",
                    "image": None,
                    "price": 99.0,
                    "capacity": 500,
                    "category": "Tech",
                    "organizerId": "org-1",
                    "organizerName": "Test Org",
                    "ticketsSold": 42,
                }
            ]
        )

        self.ticket_types = FakeCollection(
            [
                {
                    "_id": self.ticket_id,
                    "event_id": self.event_id,
                    "name": "General Admission",
                    "price": 9900,
                    "currency": "EUR",
                    "available": 10,
                }
            ]
        )

        self.reservations = FakeCollection([])


@pytest.fixture(autouse=True)
def prevent_nested_startup_tests(monkeypatch):
    monkeypatch.setenv("SKIP_STARTUP_TESTS", "1")


@pytest.fixture(autouse=True)
def skip_real_database(monkeypatch):
    monkeypatch.setenv("SKIP_DB_INIT", "1")


@pytest.fixture
def fake_db():
    return FakeDatabase()


@pytest.fixture(autouse=True)
def override_db(monkeypatch, fake_db):
    monkeypatch.setattr(main, "get_database", lambda: fake_db)
    return fake_db


@pytest.fixture
def client():
    with TestClient(main.app) as test_client:
        yield test_client


def auth_headers():
    return {"Authorization": "Bearer testing-token"}


def test_serialize_event_defaults_image():
    event_doc = {
        "_id": ObjectId(),
        "title": "Minimal Event",
        "description": "No image provided",
        "date": "2025-02-01",
        "time": "20:00",
        "venue": "Arena",
        "location": "Berlin",
        "price": 50.0,
        "capacity": 1000,
        "category": "Music",
        "organizerId": "org-x",
        "organizerName": "Org X",
        "ticketsSold": 0,
    }

    serialized = main.serialize_event(event_doc)
    assert serialized["image"].startswith("https://images.unsplash.com")


def test_parse_object_id_rejects_invalid():
    with pytest.raises(main.HTTPException) as excinfo:
        main.parse_object_id("invalid-object-id")
    assert excinfo.value.status_code == 400


def test_list_events_returns_seed_data(client):
    response = client.get("/v1/events", headers=auth_headers())
    assert response.status_code == 200
    payload = response.json()
    assert payload["page"] == 1
    assert len(payload["items"]) == 1
    assert payload["items"][0]["title"] == "Test Conference"


def test_get_event_returns_ticket_info(client, fake_db):
    response = client.get(
        f"/v1/events/{str(fake_db.event_id)}",
        headers=auth_headers(),
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["event"]["id"] == str(fake_db.event_id)
    assert payload["ticketTypes"][0]["name"] == "General Admission"


def test_create_event_persists_document(client, fake_db):
    body = {
        "title": "Brand New Event",
        "description": "Launch party",
        "date": "2025-05-05",
        "time": "18:30",
        "venue": "HQ",
        "location": "Amsterdam",
        "image": "https://example.com/image.png",
        "price": 25.0,
        "capacity": 150,
        "category": "Community",
    }

    response = client.post("/v1/events", json=body, headers=auth_headers())
    assert response.status_code == 201
    returned = response.json()
    assert returned["title"] == body["title"]
    assert returned["organizerId"] == "user-123"  # mocked user in main.get_current_user
    assert len(fake_db.events.documents) == 2


def test_reserve_tickets_updates_availability(client, fake_db):
    reservation_body = {
        "ticketTypeId": str(fake_db.ticket_id),
        "quantity": 2,
    }

    response = client.post(
        f"/v1/events/{str(fake_db.event_id)}/reserve",
        json=reservation_body,
        headers=auth_headers(),
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["remaining"] == 8
    ticket_doc = fake_db.ticket_types.documents[0]
    assert ticket_doc["available"] == 8
    assert len(fake_db.reservations.documents) == 1

