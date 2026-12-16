# LaundryFlow

Manager-side laundry order management: customers, service pricing, orders, QR tokens, and delivery reminders.

## Status

**Phase 0**: the project skeleton boots locally. Features land in later phases.

## Stack

| Layer    | Technology                          | Local URL               |
|----------|-------------------------------------|-------------------------|
| Frontend | React + Vite + Tailwind             | http://localhost:5173   |
| Backend  | FastAPI + SQLAlchemy + Alembic      | http://localhost:8000   |
| Database | PostgreSQL (`laundryflow`)          | n/a                     |

## Run locally

### 1. Database

Create a PostgreSQL database named `laundryflow`:

```bash
createdb laundryflow
```

### 2. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # edit DATABASE_URL if needed
alembic upgrade head
uvicorn app.main:app --reload
```

Health check: http://localhost:8000/api/health

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. It should show **"Backend connected ✅"**.