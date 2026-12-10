# Mercadummy 🛒💸

## Development

### Backend

Requirements: Node.js 22 (22.22.3+) or 24 (24.15.0+), and Docker to run the databases locally.

The backend runs as two processes: the **API** and the **outbox worker**, which copies every change in PostgreSQL to the MongoDB views read by the catalog. Run all commands below in `backend/`.

#### Step by step

1. **Configure the environment.** Copy `.env.example` to `.env`. The defaults work with the local containers. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the admin account created in step 6.

   ```bash
   cp .env.example .env
   ```

2. **Start the databases** (PostgreSQL, MongoDB and Redis). Skip this step if you set the URLs of your own databases in `.env`. MongoDB runs the `mongodb/mongodb-atlas-local` image, which includes `mongot`, required by the catalog search. It is a single-node replica set, so `MONGODB_URL` needs `?directConnection=true`.

   ```bash
   docker compose up -d --wait
   ```

3. **Install the dependencies and create the PostgreSQL tables.**

   ```bash
   npm install
   npx prisma migrate deploy
   ```

4. **Start the API** on `http://localhost:3000`, in its own terminal.

   ```bash
   npm run start:dev
   ```

5. **Start the worker** in a second terminal. It creates the MongoDB indexes, including the search index, and keeps the views up to date. Without it, the catalog stays empty.

   ```bash
   npm run start:worker:dev
   ```

6. **Create the admin account**, once. It uses `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_FULL_NAME` from `.env`, or from the command line.

   ```bash
   npm run admin:create
   ```

7. **Import the catalog** from DummyJSON (24 categories, 194 products) through the API. It logs in with the same admin account. Running it again only creates what is missing.

   ```bash
   npm run catalog:import
   ```

8. **Check the catalog.** Products appear after the worker processes the events, usually within a second.

   ```bash
   curl http://localhost:3000/categories
   curl "http://localhost:3000/products?limit=3"
   ```

To run from a build instead of watch mode, use `npm run build`, then `npm start` and `npm run start:worker`.

#### Scripts

| Script                     | What it does                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `npm run start:dev`        | Starts the API in watch mode, compiled to `dist/`                                                  |
| `npm run start:worker:dev` | Starts the outbox worker in watch mode, compiled to `dist-worker/` so it does not clash with the API |
| `npm run build`            | Compiles the API and the worker to `dist/`                                                         |
| `npm start`                | Starts the API from the build                                                                      |
| `npm run start:worker`     | Starts the worker from the build                                                                   |
| `npm run admin:create`     | Creates an `admin` account in PostgreSQL from `ADMIN_*`; fails without changes if the e-mail exists |
| `npm run catalog:import`   | Imports the DummyJSON catalog through the API (`CATALOG_API_URL`); existing records are skipped    |
| `npm run typecheck`        | Checks the TypeScript types                                                                        |
| `npm run lint`             | Runs ESLint; `npm run lint:fix` applies automatic fixes                                            |
| `npm run format:check`     | Checks the formatting with Prettier; `npm run format` rewrites the files                           |

The scripts that compile code run `prisma generate` first, so the Prisma client always matches `prisma/schema.prisma`. `admin:create` compiles to `dist-scripts/`. `catalog:import` imports nothing from the backend, and Node runs `tools/import-dummyjson.ts` directly.

The environment variables are described in `backend/.env.example` and in [Backend Architecture](docs/backend/architecture.md#configuration). The import is detailed in [DummyJSON Extraction](docs/backend/02-dummyjson-extraction.md#running-the-migration).

#### Validation

Before reporting a change as ready:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

#### Troubleshooting

Run the commands below in `backend/`.

**The worker logs `MongoDB search index sync failed ... Topology cache is unavailable`.**

`mongot`, the search process inside the `mongodb/mongodb-atlas-local` container, cannot connect to `mongod`. A few seconds after the container is created, this is expected: `mongot` is still starting, and the worker retries every `WORKER_RETRY_DELAY_MS`. If it persists, check whether `mongot`'s internal user exists:

```bash
docker compose exec mongodb mongosh --quiet "mongodb://127.0.0.1:27017/admin?directConnection=true" \
  --eval 'db.getUsers().users.map((u) => u.user)'
```

An empty list means the container's first initialization was interrupted before creating `mongotUser`; the container logs show `Detected unclean shutdown` right after `replSetInitiate`. The image only initializes an empty volume, so restarting does not fix it. Recreate the MongoDB volumes; PostgreSQL and Redis are not affected:

```bash
docker compose rm -sf mongodb
docker volume rm mercadummy-dev_mongodb-atlas-data mercadummy-dev_configdb mercadummy-dev_mongot
docker compose up -d --wait mongodb
```

Then run the check above again, which must list `mongotUser`, and start the worker. MongoDB only holds views, so nothing is lost: if PostgreSQL already has data, requeue it with `requeue-all` from [MongoDB Reprocessing](docs/backend/05-mongodb-reprocessing.md#path-b-requeue-records).

**The worker or the API logs `MongoDB connection is unavailable` while the container is healthy.**

`MONGODB_URL` lacks `?directConnection=true`. The container is a single-node replica set that advertises its internal host name, which is not reachable from outside Docker.

**The MongoDB container exits with `Unable to acquire security key[s]`.**

The data volume was created by another MongoDB image, such as the former `mongo:8.3`. `compose.yaml` now uses the `mongodb-atlas-data` volume; remove the old volume with `docker volume rm mercadummy-dev_mongodb-data`.

**The catalog search returns nothing, but the catalog lists products.**

The search index does not exist yet, or `mongot` is still building it. The worker creates it on startup and logs `MongoDB search index created`; the build runs in the background and takes a few seconds.

### Frontend

Requirements: Node.js 22 (22.22.3+) or 24 (24.15.0+), and the backend running. Run all commands below in `frontend/`.

1. Configure the environment (`VITE_API_URL` points to the backend API, defaulting to `http://localhost:3000`):

   ```bash
   cp .env.example .env
   ```

2. Install dependencies and start the dev server (`http://localhost:5173`):

   ```bash
   npm install
   npm run dev
   ```

#### Validation

Before reporting a change as ready:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```
