<h1>
  <img src="frontend/public/favicon.webp" alt="" width="28" align="absmiddle" />
  Mercadummy
</h1>

E-commerce prototype built with **CQRS**, **Transactional Outbox**, and **polyglot persistence** across PostgreSQL, MongoDB, and Redis.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis&logoColor=white)

![Mercadummy catalog](docs/assets/catalog-preview.webp)

## Overview

- **Catalog & Search:** browse products with full-text search (prefix, stemming, and typo tolerance), category and stock filters, and cursor pagination.
- **Product Details:** image gallery, pricing, discount badges, availability, and specifications.
- **Auth & Cart:** cookie-based sessions with `user` and `admin` roles, plus persistent shopping carts.
- **Checkout & History:** transactional stock validation, idempotent order placement, and order history snapshots.

### Polyglot Persistence

| Database   | Library / Engine      | Responsibility                                                                                |
| ---------- | --------------------- | --------------------------------------------------------------------------------------------- |
| PostgreSQL | Prisma                | Source of truth for users, catalog, transactional checkout/stock, and `outbox_events`         |
| MongoDB    | Mongoose + `mongot`   | Screen-shaped read projections and catalog search, synced asynchronously by the outbox worker |
| Redis      | `node-redis` + Lua    | Ephemeral sessions (`24h`) and shopping carts (`7d`) with atomic stock/quantity operations    |

## Tech Stack

- **Backend:** Node.js, TypeScript, NestJS (`@nestjs/cqrs`), Prisma, Mongoose, `node-redis`, `class-validator`
- **Frontend:** React 19, TypeScript, Vite, TanStack Router, TanStack Query, TanStack Form, Zod, Tailwind CSS v4, i18next
- **Catalog Seed:** [DummyJSON](https://dummyjson.com) (24 categories and 194 products imported through the API)

## Running Locally

### Prerequisites

- **Node.js** `22` (`22.22.3+`) or `24` (`24.15.0+`)
- **Docker** (with Docker Compose)

### 1. Start databases and configure the backend

```bash
cd backend
cp .env.example .env
docker compose up -d --wait
npm install
npx prisma migrate deploy
```

### 2. Start the API and Outbox Worker

Run both processes in separate terminals inside `backend/`:

**Terminal 1 — API** (`http://localhost:3000`):

```bash
npm run start:dev
```

**Terminal 2 — Outbox Worker** (creates MongoDB indexes and projects PostgreSQL changes):

```bash
npm run start:worker:dev
```

### 3. Seed the catalog (first run)

With the API and Worker running, create the admin account and import the DummyJSON catalog (uses `ADMIN_*` from `backend/.env`):

```bash
cd backend
npm run admin:create
npm run catalog:import
```

### 4. Start the frontend

In a new terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

## Repository Structure

- `backend/` — NestJS REST API, outbox worker, Prisma schema, and DummyJSON import script
- `frontend/` — React single-page application
- `docs/` — Technical specifications, data models, and API contract
- `documentos/` — Academic deliverables and presentations for the course
