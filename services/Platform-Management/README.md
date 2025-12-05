# Spotlight Platform Management Service

This folder hosts the Spotlight Platform Management experience: a FastAPI backend that powers event data and a Vite/React frontend for the operator UI.

## Prerequisites

- Python 3.11+
- Node.js 18+ (for the frontend)
- Access to a MongoDB instance (local `mongodb://localhost:27017` is fine)

## Backend

```bash
cd services/Platform-Management/backend
python -m venv .venv
.venv\Scripts\activate  # or source .venv/bin/activate on Unix
pip install -r requirements.txt
cp env.example .env
uvicorn main:app --reload
```

### Automatic health tests on startup

When `uvicorn` boots the API it now runs the backend pytest suite automatically. If the tests fail the service stops so regressions are caught immediately.

Environment switches:

- `SKIP_STARTUP_TESTS=1` – disables the automatic pytest run (mainly useful for local debugging).
- `SKIP_DB_INIT=1` – skips the Mongo connection/seed phase (used by the tests and when no database is available).

Both flags are respected by the startup hook. The test runner also sets them under the hood to avoid recursion.

### Running tests manually

```bash
cd services/Platform-Management/backend
pytest tests
```

The suite includes unit coverage for helpers plus FastAPI endpoint tests backed by an in-memory fake database.

## Frontend

```bash
cd services/Platform-Management
npm install
npm run dev
```

The Vite dev server proxies API calls to the FastAPI service running on `http://localhost:8000`.

## Docker

To spin up the stack in containers run from `services/Platform-Management`:

```bash
docker compose up --build
```

This builds both the backend and frontend and exposes them via the ports defined in `docker-compose.yml`.

