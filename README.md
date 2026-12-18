# StageBook — Live Music Venue & Artist Booking Platform

**StageBook** is a full-stack live music discovery and show booking application built with a **Next.js (App Router) + TypeScript + Tailwind CSS** frontend and a **Flask 3 + SQLAlchemy 2 + PostgreSQL** REST API.

It connects independent music venues and performing artists with URL-synced multi-facet discovery, conflict-aware show scheduling, ownership-based CRUD, and a one-click demo account for effortless exploration.

---

## Key Features

### Frontend Engineering Highlights
- **Next.js App Router + Strict TypeScript** — Strongly typed API contracts, Zod validation schemas, and modular component architecture.
- **URL-Synced Multi-Facet Discovery** — Debounced search (by name, city, or `"City, State"`), genre filters, `"Currently Seeking"` toggles, and Grid vs. City-Grouped views synced directly to URL search params for bookmarkable, back-button-safe browsing.
- **Server-State Management (TanStack Query v5)** — Cached queries, automatic invalidation on mutations, loading skeletons, and graceful error/empty states.
- **Accessible Forms & UX** — React Hook Form + Zod client validation paired with server-side field error mapping, interactive keyboard-accessible genre chips, searchable artist/venue show booking selectors, confirmation dialogs, and a gallery-white music discovery design (`Archivo` + `Inter`).
- **One-Click Demo Account** — Reviewers can sign into a pre-seeded demo account from `/login` to test creating, editing, booking, and deleting immediately.

### Backend & Full-Stack Highlights
- **Modular Flask 3 REST API (`/api/v1`)** — Application factory pattern, nested Blueprints, Pydantic v2 input validation, and structured JSON error responses.
- **Double-Booking Conflict Detection** — `POST /api/v1/shows` verifies schedule overlaps across both the selected artist and venue and returns `409 Conflict` with details of the colliding show.
- **Relational Schema & Query Optimization** — Indexed PostgreSQL tables (`users`, `venues`, `artists`, `shows`), Alembic/Flask-Migrate migrations, cascade deletes, and `GROUP BY` / `joinedload` queries to eliminate N+1 round trips.
- **JWT Authentication & Ownership Authorization** — Secure password hashing (`werkzeug.security`), Bearer JWT sessions (`Flask-JWT-Extended`), and per-resource ownership checks.
- **Automated Testing & CI** — Backend `pytest` integration tests, frontend `vitest` + React Testing Library component tests, Docker Compose local stack, and GitHub Actions CI.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript 5, Tailwind CSS, TanStack Query v5, React Hook Form, Zod, Lucide Icons, Sonner |
| **Backend** | Python 3.12, Flask 3, SQLAlchemy 2, Flask-Migrate (Alembic), Flask-JWT-Extended, Pydantic v2, Gunicorn |
| **Database** | PostgreSQL 16 (production / Docker), SQLite (zero-config local dev & in-memory testing) |
| **Testing & DevOps** | Pytest, Ruff, Vitest, React Testing Library, Docker Compose, GitHub Actions |

---

## Quick Start

### Option 1: Docker Compose (Recommended — Full Postgres + Flask + Next.js)
```bash
docker compose up --build
```
- **Frontend:** http://localhost:3000
- **API Health:** http://localhost:5000/api/v1/health

### Option 2: Local Development

#### 1. Backend API
```bash
cd backend
python -m venv .venv
# Windows: .\.venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt

# Optional: copy .env.example to .env and set DATABASE_URL for PostgreSQL
# (Without DATABASE_URL, a local SQLite database is initialized automatically.)
flask --app wsgi.py db upgrade
flask --app wsgi.py seed
python wsgi.py
```

#### 2. Frontend App
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:3000 and visit **Sign in** (`/login`) to use the pre-seeded Demo Account or register your own account.

---

## Running Tests & Quality Checks

```bash
# Backend tests & linter
cd backend
pytest -v
ruff check app tests wsgi.py

# Frontend typecheck, tests & production build
cd frontend
npm run typecheck
npm test
npm run build
```

---

## API Overview (`/api/v1`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | API health check |
| `GET` | `/dashboard` | Public | Aggregated platform stats, featured venues/artists, upcoming shows |
| `POST` | `/auth/register` | Public | Register a new account |
| `POST` | `/auth/login` | Public | Sign in and receive a JWT |
| `POST` | `/auth/demo` | Public | One-click demo account login |
| `GET` | `/auth/me` | JWT | Current authenticated user profile |
| `GET` | `/venues` | Public | List/search/filter venues (`q`, `genre`, `seeking`, `sort`, `page`) |
| `GET` | `/venues/:id` | Public | Venue profile with upcoming & past shows |
| `POST` | `/venues` | JWT | Create a new venue |
| `PATCH` | `/venues/:id` | Owner | Update a venue |
| `DELETE` | `/venues/:id` | Owner | Delete a venue (cascades shows) |
| `GET` | `/artists` | Public | List/search/filter artists |
| `GET` | `/artists/:id` | Public | Artist profile with upcoming & past shows |
| `POST` | `/artists` | JWT | Create a new artist |
| `PATCH` | `/artists/:id` | Owner | Update an artist |
| `DELETE` | `/artists/:id` | Owner | Delete an artist (cascades shows) |
| `GET` | `/shows` | Public | List shows (`status=upcoming\|past\|all`, `q`) |
| `POST` | `/shows` | JWT | Book a show (returns `409` on artist/venue schedule conflict) |
| `DELETE` | `/shows/:id` | Owner | Cancel a show booking |

---

## Project Structure

```text
├── backend/
│   ├── app/
│   │   ├── routes/         # Modular Flask Blueprints (auth, venues, artists, shows, dashboard)
│   │   ├── config.py       # Env-driven Dev / Test / Prod configs
│   │   ├── models.py       # SQLAlchemy 2 models with indexes & cascades
│   │   ├── schemas.py      # Pydantic v2 validators & error formatting
│   │   └── seed.py         # Idempotent curated seed dataset
│   ├── migrations/         # Alembic database migrations
│   └── tests/              # Pytest API integration test suite
├── frontend/
│   ├── src/
│   │   ├── app/            # Next.js App Router pages (dashboard, venues, artists, shows, login)
│   │   ├── components/     # Reusable accessible UI, layout, cards & forms
│   │   ├── lib/            # Typed API client, AuthContext, Zod validators, formatting utils
│   │   └── types/          # Shared TypeScript domain interfaces
│   └── __tests__/          # Vitest + React Testing Library tests
├── .github/workflows/ci.yml
└── docker-compose.yml
```
