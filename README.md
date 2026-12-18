# StageBook

StageBook is a full-stack live music venue and artist booking platform built with Next.js (App Router), TypeScript, Tailwind CSS, Flask, SQLAlchemy, and PostgreSQL.

## Features

### Frontend
- **Next.js App Router & TypeScript**: Typed API client, shared domain types, and Zod validation schemas.
- **City & Multi-Facet Filtering**: Instant city tabs on the homepage, plus URL-synced search (name, city, or `"City, State"`), genre filtering, seeking-status toggles, and grid vs. city-grouped views.
- **Data Fetching & Caching**: TanStack Query v5 for query caching, mutation invalidation, loading skeletons, and empty/error states.
- **Forms & Validation**: React Hook Form + Zod client validation with server-side field error mapping, toggleable genre chips, artist/venue dropdowns for show booking, and confirmation dialogs.

### Backend
- **Flask 3 REST API (`/api/v1`)**: Application factory, nested Blueprints, Pydantic v2 validation, and consistent JSON error responses.
- **Schedule Conflict Checks**: `POST /api/v1/shows` checks for overlapping bookings on both the artist and venue calendars and returns `409 Conflict` with the conflicting show details.
- **Database & Migrations**: Indexed PostgreSQL tables (`users`, `venues`, `artists`, `shows`), Alembic migrations via Flask-Migrate, cascade deletes, and eager loading / SQL grouping to avoid N+1 queries.
- **Authentication & Ownership**: Password hashing (`werkzeug.security`), JWT bearer auth (`Flask-JWT-Extended`), per-resource ownership checks, and a pre-seeded demo account on `/login`.

## Tech Stack

| Layer | Stack |
| :--- | :--- |
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, Zod, Sonner |
| Backend | Python 3.12, Flask 3, SQLAlchemy 2, Flask-Migrate, Flask-JWT-Extended, Pydantic v2, Gunicorn |
| Database | PostgreSQL 16 (production / Docker), SQLite (local dev fallback & tests) |
| Testing & CI | Pytest, Ruff, Vitest, React Testing Library, Docker Compose, GitHub Actions |

## Quick Start

### Docker Compose (PostgreSQL + Flask + Next.js)
```bash
docker compose up --build
```
- Frontend: http://localhost:3000
- API health check: http://localhost:5000/api/v1/health

### Local Development

#### Backend
```bash
cd backend
python -m venv .venv
# Windows: .\.venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt

# Optional: copy .env.example to .env and set DATABASE_URL for PostgreSQL.
# Without DATABASE_URL, a local SQLite database is created automatically.
flask --app wsgi.py db upgrade
flask --app wsgi.py seed
python wsgi.py
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:3000 and visit `/login` to register an account or sign in with the demo account.

## Tests & Checks

```bash
# Backend
cd backend
pytest -v
ruff check app tests wsgi.py

# Frontend
cd frontend
npm run typecheck
npm test
npm run build
```

## API Endpoints (`/api/v1`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Health check |
| `GET` | `/dashboard` | Public | Platform counts, recent venues/artists, upcoming shows |
| `POST` | `/auth/register` | Public | Register a new account |
| `POST` | `/auth/login` | Public | Sign in and receive a JWT |
| `POST` | `/auth/demo` | Public | Sign into the demo account |
| `GET` | `/auth/me` | JWT | Current authenticated user |
| `GET` | `/venues` | Public | List and filter venues (`q`, `genre`, `seeking`, `sort`, `page`) |
| `GET` | `/venues/:id` | Public | Venue details with upcoming and past shows |
| `POST` | `/venues` | JWT | Create a venue |
| `PATCH` | `/venues/:id` | Owner | Update a venue |
| `DELETE` | `/venues/:id` | Owner | Delete a venue |
| `GET` | `/artists` | Public | List and filter artists |
| `GET` | `/artists/:id` | Public | Artist details with upcoming and past shows |
| `POST` | `/artists` | JWT | Create an artist |
| `PATCH` | `/artists/:id` | Owner | Update an artist |
| `DELETE` | `/artists/:id` | Owner | Delete an artist |
| `GET` | `/shows` | Public | List shows (`status=upcoming\|past\|all`, `q`) |
| `POST` | `/shows` | JWT | Book a show (`409` on artist or venue schedule conflict) |
| `DELETE` | `/shows/:id` | Owner | Cancel a show |

## Project Structure

```text
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── config.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── seed.py
│   ├── migrations/
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   └── types/
│   └── __tests__/
├── .github/workflows/ci.yml
├── docker-compose.yml
└── render.yaml
```
