# LaundryFlow

Manager-side laundry order management: customers, service pricing, orders, QR tokens, and delivery reminders.

## What it does

- Manager login (JWT).
- Customer records (add, search, edit, order history).
- Service pricing table (clothing items × services).
- Order creation with live rate lookup, backend-authoritative total calculation, and sequential order IDs (`LF-YYYY-XXXXX`).
- QR code per order (encodes the order ID) + downloadable PNG.
- Printable order token (HTML → browser print).
- Order edit (recalculate total).
- Dashboard: summary counts, **Expected Today**, **Tomorrow**, **Overdue** delivery reminders, **Recent Orders**.
- Manual **Mark Collected** action — removes an order from reminder panels; keeps it in history.


## Stack

| Layer    | Technology                          | Local URL               |
|----------|-------------------------------------|-------------------------|
| Frontend | React + Vite + Tailwind             | http://localhost:5173   |
| Backend  | FastAPI + SQLAlchemy + Alembic      | http://localhost:8001   |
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
source .venv/bin/activate          # Windows: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env               # edit DATABASE_URL with your Postgres password
alembic upgrade head
python -m app.seed                 # seeds manager + services + items + rates from data.csv
uvicorn app.main:app --reload --port 8001
```

Health check: http://localhost:8000/api/health
API docs: http://localhost:8001/docs

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173
Login: manager / manager123 (from backend/.env).

## What it gets wrong (v1 limitations)

#### Being honest — these are the things the tool should not be trusted for yet:

1. Editing an order recalculates from current rates, not the rates originally applied. If a rate changed after the order was created and you later edit the order, the unchanged lines still get recomputed at the new rate. 
2. No per-order status beyond Collected — no "washing / ready" tracking (PRD explicitly excludes this).
3. No customer or worker login — manager-only, as per PRD.
4. QR code carries only the order ID (LF-YYYY-XXXXX) — it does not track processing status.
5. No timezone handling for dates — uses server local date.
6. No automated tests in this version.

## Recording
3-minute demo recording: https://drive.google.com/file/d/1ybMqef_W9YVQxEra76bFnF0QECJ1cBpe/view?usp=sharing

## Repository layout

- research.md — problem + existing solutions + sources
- fieldwork.md — visit notes, photos, conversation
- data.csv — real rate data from the shop
- photos/ — 2 timestamped photos
- ai-chats/ — exported AI chat transcripts used during the build
- reflection.md — post-build reflection
- backend/ — FastAPI app
- frontend/ — React app

## AI chats
See ai-chats/ — raw exported transcripts of all AI conversations used during this project.