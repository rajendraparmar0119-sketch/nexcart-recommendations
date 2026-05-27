# E-Commerce Recommendation System

A full-stack e-commerce platform with a hybrid recommendation engine. The backend is a FastAPI service backed by PostgreSQL; the frontend is a Next.js application. Recommendations combine event-weighted trending, item-based collaborative filtering, content/category similarity, and age-group demographic signals.

---

## 1. System Overview

The system is split into three deployable units:

| Unit | Stack | Responsibility |
|------|-------|----------------|
| `backend` | FastAPI, SQLAlchemy (async), asyncpg, Pydantic v2, Alembic | REST API, auth, business logic, recommendation engine |
| `frontend` | Next.js 16 (App Router), React 19, Redux Toolkit, Tailwind CSS v4 | Storefront, cart/checkout, admin panel, client-side analytics |
| `postgres` | PostgreSQL 16 (containerized) | Primary data store for users, products, orders, events, reviews |

Authentication uses stateless JWT (HS256) issued by the backend; the frontend stores the access token in `localStorage` and attaches it to each API call via an Axios interceptor. Recommendation logic is computed on-demand against transactional tables; no separate model store is required for the current dataset size.

### High-level architecture

```
                  +-------------------+
                  |    Browser (SPA)  |
                  | Next.js / React   |
                  +---------+---------+
                            | HTTPS / JSON, Bearer JWT
                            v
                  +-------------------+
                  |   FastAPI API     |
                  |   /api/v1/*       |
                  +----+----------+---+
                       |          |
            async SQLA |          | RecommendationEngine
                       v          v
                  +-------------------+
                  |   PostgreSQL 16   |
                  |  users, products, |
                  |  orders, events,  |
                  |  reviews, cart    |
                  +-------------------+
```

---

## 2. Repository Layout

```
recommendation-system/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # Route modules: auth, users, products, cart,
│   │   │                    # orders, reviews, events, recommendations
│   │   ├── core/            # config.py (settings), security.py (JWT, hashing)
│   │   ├── db/              # SQLAlchemy Base + async session factory
│   │   ├── models/          # ORM models (User, Product, Order, Event, ...)
│   │   ├── schemas/         # Pydantic request/response schemas
│   │   ├── repositories/    # Data-access layer (CRUD helpers)
│   │   ├── services/        # Domain services (recommendation.py)
│   │   └── main.py          # FastAPI app, CORS, router include
│   ├── alembic/             # Migration environment
│   ├── scripts/             # create_superuser, seed_db, seed_bulk
│   ├── requirements.txt
│   └── .env                 # Local-only secrets (not committed)
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router routes
│   │   ├── components/      # UI components (ecom/, layout/)
│   │   └── lib/             # api.ts (Axios), store.ts (Redux), features/
│   ├── package.json
│   └── next.config.ts
├── docker-compose.yml       # Postgres service
├── start_backend.sh         # Local dev runner for the API
└── README.md
```

---

## 3. Data Model

| Table | Key columns | Notes |
|-------|-------------|-------|
| `users` | `email` (unique), `hashed_password`, `age_group`, `is_superuser` | bcrypt-hashed passwords |
| `categories` | `name` (unique) | Product taxonomy |
| `products` | `category_id`, `price`, `stock`, `tags` | Indexed on `name`, `category_id` |
| `cart_items` | `user_id`, `product_id`, `quantity` | One row per (user, product) |
| `orders` / `order_items` | `status`, `price_at_time` | Snapshots price at purchase |
| `reviews` | `rating` (1–5), `comment` | Verified against `order_items` before allow |
| `user_events` | `event_type`, `time_spent_seconds`, nullable `user_id` and `session_id` | Records `view`, `click`, `add_to_cart`, `purchase`; anonymous events permitted |

`user_events` is the substrate the recommendation engine reads from; all interactive product surfaces in the frontend emit events through `/api/v1/events`.

---

## 4. Recommendation Engine

Implementation: [backend/app/services/recommendation.py](backend/app/services/recommendation.py).

`RecommendationEngine.get_recommendations(user, limit)` is a hybrid that blends four signals and dedupes the result:

1. **Trending (`get_trending_products`)** — event-weighted score per product:
   `purchase * 10 + add_to_cart * 5 + view * 1 + (time_spent_seconds / 60)`, grouped by `product_id`. Cold-start safe; runs for both anonymous and authenticated users.
2. **Collaborative filtering (`get_collaborative_filtering`)** — item-based via purchase overlap. Finds users who bought any product the current user bought, then ranks the products *they* bought that the current user has *not*.
3. **Content-based (`get_content_based`)** — pulls the user's most-interacted category from `user_events` and returns products from that category.
4. **Demographic (`get_age_group_recommendations`)** — top products by event count among users sharing the current user's `age_group`.

If the union of these signals is shorter than `limit`, the engine top-ups from trending. Each signal is fetched in its own query and the limits are tunable per call site.

### Cost / scalability notes

- All four queries are linear in the relevant slice of `user_events` and `order_items`. The hot path is `get_trending_products`, which scans `user_events`; index `(product_id, event_type)` if you start to see latency.
- Materialized views (`mv_trending_products`, refreshed every N minutes) are the natural next step once the events table grows past a few million rows.
- Collaborative filtering as implemented is two passes; for larger catalogs, precompute a user×item matrix offline and serve from a vector store or Redis sorted set.

---

## 5. API

Base URL: `/api/v1`. Interactive docs: `GET /docs` (Swagger UI), `GET /redoc`.

### Auth

| Method | Path | Notes |
|--------|------|-------|
| `POST` | `/auth/login` | OAuth2 password flow, `application/x-www-form-urlencoded`. Returns `{access_token, token_type}` |

JWT bearer token must be sent as `Authorization: Bearer <token>` on protected endpoints. Token TTL is 8 days (see [backend/app/core/config.py](backend/app/core/config.py)).

### Users

| Method | Path | Auth |
|--------|------|------|
| `POST` | `/users/` | Public — registration |
| `GET` | `/users/me` | User |
| `GET` | `/users/` | Admin |
| `GET` | `/users/{id}` | Admin |
| `PATCH` | `/users/{id}` | Admin |
| `DELETE` | `/users/{id}` | Admin |

### Products & Categories

| Method | Path | Auth |
|--------|------|------|
| `GET` | `/products/` (`?skip=&limit=&category_id=&search=`) | Public |
| `GET` | `/products/count` | Public |
| `GET` | `/products/{id}` | Public |
| `POST` `PUT` `DELETE` | `/products/...` | Admin |
| `GET` | `/products/categories` | Public |
| `POST` `PUT` `DELETE` | `/products/categories/...` | Admin |

### Cart, Orders, Reviews

| Method | Path | Auth |
|--------|------|------|
| `GET` `POST` `PUT` `DELETE` | `/cart/...` | User |
| `GET` `POST` | `/orders/`, `/orders/{id}` | User |
| `GET` | `/orders/admin/all` | Admin |
| `PATCH` | `/orders/admin/{id}/status` | Admin |
| `GET` | `/reviews/product/{id}` | Public |
| `GET` | `/reviews/verify-purchase/{id}` | User |
| `POST` | `/reviews/` | User (verified buyer only) |

### Events & Recommendations

| Method | Path | Auth |
|--------|------|------|
| `POST` | `/events/` | Optional (anonymous allowed) |
| `GET` | `/recommendations/` | Optional — personalized if authenticated, trending fallback otherwise |

---

## 6. Local Setup

### 6.1 Prerequisites

- Python 3.10+
- Node.js 20+ and npm
- Docker (for Postgres) — or a local Postgres 14+ instance

### 6.2 Database

```bash
docker compose up -d postgres
```

This starts PostgreSQL 16 on `localhost:5432` with the credentials from [docker-compose.yml](docker-compose.yml).

### 6.3 Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# Apply schema
alembic upgrade head
# Or, for a fresh dev DB without migrations:
# python create_db.py

# Seed sample data and an admin
python -m scripts.seed_db
python -m scripts.create_superuser --email admin@example.com --password admin123 --name "Admin"

# Run
uvicorn app.main:app --reload --port 8000
```

A convenience script is provided: `./start_backend.sh` (runs migrations-free, uses the local venv, writes to `backend.log`).

API will be available at `http://localhost:8000`; Swagger UI at `http://localhost:8000/docs`.

### 6.4 Frontend

```bash
cd frontend
npm install
npm run dev          # http://localhost:3000
```

The frontend currently points at `http://localhost:8000` for API calls; override with `NEXT_PUBLIC_API_BASE_URL` if [frontend/src/lib/api.ts](frontend/src/lib/api.ts) has been wired for it.

---

## 7. Environment Configuration

### Backend (`backend/.env`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `POSTGRES_SERVER` | `localhost` | DB host |
| `POSTGRES_PORT` | `5432` | DB port |
| `POSTGRES_USER` | `postgres` | DB user |
| `POSTGRES_PASSWORD` | — | DB password (required in non-dev) |
| `POSTGRES_DB` | `ecommerce_db` | Database name |
| `SECRET_KEY` | dev-only placeholder | HMAC key for JWT — **must** be set in any non-local environment |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `11520` (8 days) | JWT TTL |

Settings are loaded by `pydantic-settings` from `backend/.env` (see [backend/app/core/config.py](backend/app/core/config.py)).

### Frontend

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend base URL exposed to the browser |

Variables prefixed with `NEXT_PUBLIC_` are inlined into the client bundle at build time; do not put secrets there.

---

## 8. Scalability Considerations

The current implementation is sized for a single-node deployment with a few thousand products and modest event volume. The following are the natural scaling levers, in the order they typically become necessary:

1. **Stateless API + horizontal scale.** The FastAPI service holds no in-process state; put it behind a load balancer and scale out. Use `uvicorn --workers N` or run multiple containers.
2. **Async I/O end-to-end.** All DB access goes through `asyncpg` via SQLAlchemy's async session, so a single worker handles many concurrent requests cheaply. Tune the pool (`pool_size`, `max_overflow`) in [backend/app/db/](backend/app/db/) before scaling worker count.
3. **Read replicas.** Recommendations and product listings are read-heavy; route them to a Postgres replica once write QPS makes contention visible.
4. **Caching.**
   - Trending feed: cache the result of `get_trending_products` in Redis with a 1–5 minute TTL; it is the dominant cost of `/recommendations`.
   - Product detail pages: HTTP cache headers + CDN.
   - Per-user recommendations: cache per `user_id` for 60 seconds; invalidate on new purchase events if freshness matters.
5. **Recommendation engine.**
   - Move trending into a materialized view refreshed by a scheduled job (cron, `pg_cron`, or a worker process).
   - Precompute item-item similarity offline and serve top-K via Redis sorted sets when the user×item matrix outgrows pure-SQL collaborative filtering.
   - For >10M events, partition `user_events` by month and archive cold partitions.
6. **Event ingestion.** `/events/` is currently a synchronous insert. Once it dominates write traffic, swap to a producer that pushes onto a queue (NATS, Kafka, SQS) consumed by a worker batching inserts.
7. **JWT.** Tokens are stateless; revocation requires either a short TTL with refresh tokens or a denylist in Redis. Today the system relies on the 8-day TTL.

---

## 9. Deployment

The repository ships only a development `docker-compose.yml` (Postgres only). A production setup typically looks like:

### 9.1 Container images

**Backend `Dockerfile` (suggested):**

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

**Frontend:** use the standard Next.js production build:

```bash
npm run build
npm start    # or deploy to Vercel / a Node runtime
```

### 9.2 Production checklist

- [ ] Set a strong `SECRET_KEY`; rotate on incident.
- [ ] Restrict `CORS` origins in [backend/app/main.py](backend/app/main.py) — `allow_origins=["*"]` is dev-only.
- [ ] Move secrets out of `.env` files into the platform secret manager (AWS Secrets Manager, GCP Secret Manager, Doppler, etc).
- [ ] Run `alembic upgrade head` as a release step, not at boot.
- [ ] Terminate TLS at the load balancer; forward `X-Forwarded-*` headers.
- [ ] Configure structured logging and a health probe (`GET /` returns 200).
- [ ] Set up backups and PITR on Postgres; verify restore.
- [ ] Add request rate limiting (e.g. `slowapi` or at the gateway) on `/auth/login` and `/users/` (registration).
- [ ] Pin frontend to a specific backend origin via `NEXT_PUBLIC_API_BASE_URL` at build time.

### 9.3 Reference topology

```
   Internet
      |
      v
   CDN (frontend static + image cache)
      |
      v
   Load balancer (TLS termination)
      |
      +--> Next.js (Node) x N
      |
      +--> FastAPI (uvicorn) x N
                 |
                 +--> PostgreSQL primary --> replica(s)
                 +--> Redis (cache, future)
```

---

## 10. Development Notes

- **Database access** is async only. Avoid `Session`; always use `AsyncSession` from `app/db`.
- **Schema changes** must ship with an Alembic revision (`alembic revision --autogenerate -m "..."`). Review the generated migration before committing.
- **New endpoints** belong under [backend/app/api/v1/](backend/app/api/v1/) and must be registered in [`__init__.py`](backend/app/api/v1/__init__.py).
- **Frontend conventions** are documented in [frontend/AGENTS.md](frontend/AGENTS.md) — this project uses a version of Next.js with breaking API changes; consult `node_modules/next/dist/docs/` before reaching for older patterns.
- **CORS** in dev is permissive (`*`); tighten before any non-local deploy.
- **Seeding** is idempotent only within a single run — `scripts/seed_db.py` clears events/reviews before inserting; do not run against production data.
