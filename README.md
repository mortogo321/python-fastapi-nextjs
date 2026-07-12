# FastAPI + Next.js Full-Stack Demo

A full-stack demo application showcasing an async FastAPI backend with JWT authentication paired with a Next.js frontend, both containerized for local development and production.

## What it demonstrates

- Async Python API design with FastAPI, SQLAlchemy 2.0 (async), and Alembic migrations
- JWT access/refresh token authentication with bcrypt password hashing
- Ownership-scoped CRUD with pagination (items belong to the authenticated user)
- Typed Next.js App Router frontend consuming the API with form validation
- Multi-stage Docker builds for both services with separate development/production Compose files

## What's inside

- User registration, login, and token refresh (`/api/v1/auth`)
- Current-user profile retrieval/update (`/api/v1/users/me`)
- Paginated, owner-scoped item CRUD (`/api/v1/items`)
- Health check endpoints, including a database connectivity check
- Alembic migration setup with an initial migration and a DB seed script
- Next.js pages for login, registration, and a dashboard, using React Hook Form + Zod for form handling/validation and Radix UI for accessible components

## Tech stack

- **Backend**: Python, FastAPI, SQLAlchemy (async), asyncpg/psycopg, Alembic, Pydantic, python-jose (JWT), passlib/bcrypt
- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, React Hook Form, Zod, Radix UI
- **Database**: PostgreSQL
- **Infrastructure**: Docker multi-stage builds, Docker Compose, Nginx (production), `uv` for Python dependency management

## Quickstart

### With Docker (recommended)

```bash
# Development (hot reload for both services)
docker compose -f docker/compose.development.yml up --build

# API:      http://localhost:8000
# API docs: http://localhost:8000/api/v1/docs
# Web:      http://localhost:3000
```

```bash
# Production-style build
docker compose -f docker/compose.production.yml up --build -d
```

### Running services directly

```bash
# Backend (api/) — uses uv for dependency management
cd api
uv venv .venv && source .venv/bin/activate
uv pip install -e ".[dev]"
alembic upgrade head
uvicorn app.main:app --reload

# Frontend (web/) — uses bun (bun.lock is tracked)
cd web
bun install
bun run dev
```

## Structure

- `api/app/api/v1/endpoints/` — route handlers: `auth.py`, `users.py`, `items.py`, `health.py`
- `api/app/core/` — settings (`config.py`), JWT/password hashing (`security.py`), DB session and dependency injection (`deps.py`, `database.py`)
- `api/app/models/` — SQLAlchemy models (`user.py`, `item.py`)
- `api/app/schemas/` — Pydantic request/response schemas
- `api/app/services/` — business logic layer between routes and models
- `api/app/db/seed.py` — sample data seeding script
- `api/alembic/` — database migrations
- `web/src/app/` — App Router pages: home, login, register, dashboard
- `web/src/components/`, `web/src/lib/`, `web/src/types/` — shared UI components, API client utilities, and TypeScript types
- `docker/` — `compose.development.yml`, `compose.production.yml`, Nginx config, container entrypoint scripts

## Key API endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register a new user |
| POST | `/api/v1/auth/login` | Log in and receive access/refresh tokens |
| POST | `/api/v1/auth/refresh` | Exchange a refresh token for a new token pair |
| GET | `/api/v1/users/me` | Get the current authenticated user |
| PUT | `/api/v1/users/me` | Update the current user |
| GET | `/api/v1/items` | List the current user's items (paginated) |
| POST | `/api/v1/items` | Create an item |
| GET | `/api/v1/items/{id}` | Get an item (owner-only) |
| PUT | `/api/v1/items/{id}` | Update an item (owner-only) |
| DELETE | `/api/v1/items/{id}` | Delete an item (owner-only) |
| GET | `/api/v1/health`, `/api/v1/health/db` | Liveness and database health checks |

## Frontend routes

- `/` — landing page
- `/login`, `/register` — authentication forms
- `/dashboard` — authenticated item management view
