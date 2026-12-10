# Backend Architecture

## Stack

| Technology       | Responsibility                         |
| ---------------- | -------------------------------------- |
| Node.js          | Runtime                                |
| TypeScript       | Programming language                   |
| NestJS           | Backend framework                      |
| @nestjs/cqrs     | Command and query handling             |
| Prisma           | PostgreSQL access and migrations       |
| Mongoose         | MongoDB access and schemas             |
| node-redis       | Redis access                           |
| class-validator  | DTO validation, with class-transformer |
| ESLint, Prettier | Linting and formatting                 |

## Architectural Overview

The backend is a modular NestJS application exposing a REST API.

CQRS separates operations that modify application state from operations that retrieve data through commands, queries, and their respective handlers.

| Database   | Responsibility                               |
| ---------- | -------------------------------------------- |
| PostgreSQL | Authoritative business data and transactions |
| MongoDB    | Read projections and catalog search          |
| Redis      | Sessions and shopping carts                  |

MongoDB projections are synchronized asynchronously through a Transactional Outbox.

## Directory Structure

```text
backend/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── apps/                 # one folder per process: composition roots
│   │   ├── api/
│   │   ├── worker/
│   │   └── cli/
│   ├── modules/              # business modules: HTTP, commands and queries
│   │   ├── auth/
│   │   ├── catalog/
│   │   ├── cart/
│   │   └── orders/
│   ├── read-models/          # MongoDB views, their projection and the outbox contract
│   ├── infrastructure/       # database clients and HTTP concerns, without business rules
│   │   ├── http/
│   │   ├── postgres/
│   │   ├── mongodb/
│   │   └── redis/
│   └── config/               # environment loading and validated settings
├── tools/                    # standalone scripts that import nothing from src/
├── .env.example
└── package.json
```

### Dependency Rule

```text
apps ──▶ modules ──▶ read-models ──▶ infrastructure ──▶ config
  └────────────────────▶ read-models
```

- `apps/` composes the other layers; nothing imports from `apps/`.
- `modules/` import from `read-models/` (view models and the outbox), `infrastructure/` and `config/`.
- `read-models/` does not import from `modules/`.
- `infrastructure/` does not import from `modules/` or `read-models/`.
- `config/` imports nothing from the project.
- `tools/` imports nothing from `src/`.

ESLint enforces these rules with `no-restricted-imports` (`backend/eslint.config.js`).

### Processes

Each process has a folder in `apps/` with its entrypoint (`main.ts`) and its root module.

| Process      | Entrypoint                   | Root module    | Responsibility                                  |
| ------------ | ---------------------------- | -------------- | ----------------------------------------------- |
| API          | `apps/api/main.ts`           | `ApiModule`    | REST API                                        |
| Worker       | `apps/worker/main.ts`        | `WorkerModule` | Outbox polling (`OutboxPoller`)                 |
| Admin script | `apps/cli/create-admin.ts`   | none           | Creates an `admin` account directly in PostgreSQL |
| Rebuild      | `apps/cli/rebuild-projections.ts` | `RebuildModule` | Projection rebuild (path A); see `05-mongodb-reprocessing.md` |

The API and the worker run as independent processes within the same backend codebase. The worker is a NestJS application context without an HTTP server.

`tools/import-dummyjson.ts` is not part of the backend: it is an HTTP client of the API, run directly by Node, which strips its types. `tools/tsconfig.json` type-checks it.

| Script                     | Process                                                      |
| -------------------------- | ------------------------------------------------------------ |
| `npm run start:dev`        | API in watch mode, compiled to `dist/`                       |
| `npm run start:worker:dev` | Worker in watch mode, compiled to `dist-worker/`             |
| `npm start`                | API from a build (`npm run build`)                           |
| `npm run start:worker`     | Worker from the same build                                   |
| `npm run admin:create`     | Creates an `admin` account; see `02-dummyjson-extraction.md` |
| `npm run projections:rebuild` | Rebuilds the MongoDB views from PostgreSQL; see `05-mongodb-reprocessing.md` |
| `npm run catalog:import`   | Imports the DummyJSON catalog through the API                |

In development, the worker compiles to its own directory (`tsconfig.worker.json`), so the two watchers do not delete each other's output.

### Business Modules

| Module    | Responsibility                                 |
| --------- | ---------------------------------------------- |
| `auth`    | User registration, authentication and sessions |
| `catalog` | Products, categories and catalog queries       |
| `cart`    | Shopping cart management                       |
| `orders`  | Checkout and order history                     |

Each module encapsulates its own functionality and dependencies through NestJS modules and providers.

### Infrastructure

| Directory         | Responsibility                                                                    |
| ----------------- | --------------------------------------------------------------------------------- |
| `postgres/`       | `PostgresModule` (pool and Prisma client), the generated Prisma client, error detection |
| `mongodb/`        | `MongoModule` (connection and reconnection), error detection                      |
| `redis/`          | `RedisModule` (client), error detection                                           |
| `http/`           | `HttpModule`: HTTP concerns applied to every route of the API                      |

`HttpModule` is global and registers:

| Component            | Responsibility                                                                          |
| -------------------- | --------------------------------------------------------------------------------------- |
| `ApiException`       | Error carrying the `code` and `message` body defined in the API contract                |
| `ApiExceptionFilter` | Converts every error to the contract format; database connection failures become `503`  |
| Validation pipe      | `class-validator` DTO validation; rejects unexpected fields with `400 VALIDATION_ERROR` |
| `OriginGuard`        | Rejects writes whose `Origin` differs from `FRONTEND_ORIGIN` with `403 INVALID_ORIGIN`  |
| `HTTP_CONFIG`        | Settings of the API, also used for the port and CORS in `main.ts`                       |

### Module Organization

Organize components by business module, keeping related functionality, persistence operations, supporting functions, and tests together.

Each business module has a NestJS module definition. Its internal structure depends on its responsibilities and implementation requirements.

The following example illustrates the organization of an `orders` module. The files and directories shown are illustrative and do not constitute a mandatory implementation structure.

```text
orders/
├── orders.module.ts
├── order-totals.rules.ts            # Pure business rule
├── order-totals.rules.spec.ts       # Unit test
├── controllers/
│   └── orders.controller.ts
├── dto/
│   └── orders.dto.ts
├── mappers/
│   └── order-responses.mapper.ts    # View or record → response
├── commands/
│   └── place-order.command.ts       # Command and handler
├── queries/
│   └── list-my-orders.query.ts      # Query and handler
└── repositories/
    ├── orders-postgres.repository.ts
    └── orders-mongodb.repository.ts
```

- Keep controllers under `controllers/`, one per group of routes.
- Keep DTOs under `dto/` and conversions between representations under `mappers/`.
- Keep commands under `commands/`, with each command and its handler in the same file.
- Keep queries under `queries/`, with each query and its handler in the same file.
- Keep repositories under `repositories/`.
- Query the MongoDB views through the models of `read-models/`; never write to them from a business module.
- Keep module-specific tests close to the code they validate.
- Introduce additional files and directories according to the module's actual requirements.

### File Naming

Files are named `<name>.<role>.ts`, with the name in kebab-case. The suffix states the file's role, not the shape of its code: a `.repository.ts` file may export a function.

| Suffix                                  | Role                                                                    | Example                           |
| --------------------------------------- | ----------------------------------------------------------------------- | --------------------------------- |
| `.module.ts`                            | NestJS module                                                           | `catalog.module.ts`               |
| `.controller.ts`                        | HTTP routes                                                             | `catalog-admin.controller.ts`     |
| `.dto.ts`                               | API input and output, with validation                                   | `catalog.dto.ts`                  |
| `.command.ts`                           | Command and its handler                                                 | `create-product.command.ts`       |
| `.query.ts`                             | Query and its handler                                                   | `list-products.query.ts`          |
| `.repository.ts`                        | Access to one database: `<entity>-<database>.repository.ts`             | `products-postgres.repository.ts` |
| `.service.ts`                           | Provider with logic or coordination                                     | `projector.service.ts`            |
| `.projector.ts`                         | Projection of one aggregate type into its view                          | `product.projector.ts`            |
| `.mapper.ts`                            | Pure conversion between representations                                 | `product-view.mapper.ts`          |
| `.schema.ts`                            | MongoDB collection: document type, schema, indexes, model token         | `product-view.schema.ts`          |
| `.config.ts`                            | Validated environment settings, only in `config/`                       | `worker.config.ts`                |
| `.guard.ts`, `.filter.ts`, `.pipe.ts`   | NestJS guards, exception filters and pipes                              | `session.guard.ts`                |
| `.decorator.ts`                         | NestJS decorator                                                        | `current-session.decorator.ts`    |
| `.exception.ts`                         | Exception classes                                                       | `api.exception.ts`                |
| `.errors.ts`                            | Detection of driver errors                                              | `mongo.errors.ts`                 |
| `.client.ts`                            | Wrapper around a database or driver client                              | `postgres-session.client.ts`      |
| `.rules.ts`                             | Pure business rules shared by several files                             | `order-totals.rules.ts`           |
| `.util.ts`                              | Pure technical helpers                                                  | `product-cursor.util.ts`          |
| `.script.ts`                            | Lua scripts run by a Redis repository, next to it                       | `cart-lua.script.ts`              |
| `.types.ts`                             | Types only, without runtime code                                        | `outbox-event.types.ts`           |
| `.spec.ts`                              | Test, next to the file it tests                                         | `order-totals.rules.spec.ts`      |
| `main.ts`                               | Process entrypoint, only in `apps/<process>/`                           | `apps/worker/main.ts`             |

- Class names follow the suffix: `ProductProjector`, `ProductViewsMongoRepository`, `CreateProductCommand` and `CreateProductHandler`.
- A pure function gets its own `.rules.ts` or `.util.ts` file only when more than one file uses it. Otherwise, it stays in the file that uses it.

## Component Responsibilities

The following components represent the architectural building blocks of the backend. Each module adopts the components appropriate to its functionality and complexity.

| Component          | Responsibility                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Modules            | Register controllers and providers, declare dependencies, and expose providers to other modules through NestJS dependency injection.                   |
| Controllers        | Define HTTP routes, receive requests, dispatch commands and queries, and return responses.                                                             |
| DTOs               | Define API input and output structures and establish input validation rules.                                                                           |
| Commands           | Represent operations that modify application state, carrying the data required for their execution.                                                    |
| Queries            | Represent operations that retrieve application data, carrying the parameters required for their execution.                                             |
| Handlers           | Execute individual commands or queries, enforce business rules, and coordinate the repositories, services, and functions required by the operation.    |
| Services           | Encapsulate business logic that benefits from reuse, independent organization, or dependency injection. Implemented as NestJS providers when required. |
| Pure Functions     | Encapsulate deterministic calculations, transformations, and business rules independently of framework dependencies, external state, and side effects. |
| Repositories       | Encapsulate database-specific queries and persistence operations, separating data access from business logic.                                          |
| Models and Schemas | Define domain data structures and their persistence representations according to the requirements of each database.                                    |
| Guards             | Enforce authentication and authorization before controller operations are executed.                                                                    |
| Workers            | Execute asynchronous background operations independently of the HTTP request lifecycle.                                                                |

### Component Conventions

- Handlers coordinate individual application operations and may access repositories, services, and pure functions directly.
- Services encapsulate business logic when additional separation, reuse, or dependency injection provides a concrete benefit.
- Prefer pure functions for self-contained calculations and transformations that depend exclusively on their inputs.
- Repositories are concrete implementations specific to their persistence responsibilities.
- PostgreSQL models are defined in `prisma/schema.prisma`.
- MongoDB schemas are defined with Mongoose in `read-models/<view>/<view>-view.schema.ts`, one file per view, including its indexes and model token.
- The view models are registered once per connection by `ReadModelsModule`; repositories inject them by token instead of calling `connection.model()`, which throws when a name is registered twice.
- Redis data structures are represented through TypeScript types and repository implementations.
- Authentication and authorization guards belong to the `auth` module and are reused by controllers that require access control.
- Background processing logic lives in `read-models/`; the processes that run it live in `apps/`.

## Request Flow

Controllers dispatch commands through `CommandBus` and queries through `QueryBus`, provided by `@nestjs/cqrs`.

```mermaid
flowchart LR
    HTTP[HTTP Request] --> C[Controller]

    C --> CB[CommandBus]
    C --> QB[QueryBus]

    CB --> CH[Command Handler]
    QB --> QH[Query Handler]

    CH --> R[Repositories]
    QH --> R

    CH -.-> S[Services]
    QH -.-> S
    S --> R

    R --> DB[(Databases)]
```

Handlers coordinate application operations and access repositories and services through NestJS dependency injection. Pure functions may be called directly whenever required by the operation.

## Database Access

Database connections and client initialization are centralized under `src/infrastructure/`. Connection URLs are read and validated by `config/database.config.ts`.

### PostgreSQL

Use Prisma for relational data access.

The Prisma schema and migrations define the database structure, including the additional SQL required by the PostgreSQL model.

Schema and migration files are maintained under `backend/prisma/`. The client is generated into `src/infrastructure/postgres/generated/`, which is not versioned.

### MongoDB

Use Mongoose for document schemas and collection access.

Repositories encapsulate queries and persistence operations against the read projections.

Projection writes are owned by the projection processing and rebuilding flows.

The catalog search uses a MongoDB Search index, which requires `mongot`: MongoDB Atlas or, locally, the `mongodb/mongodb-atlas-local` image. See `04-mongodb-model.md`.

### Redis

Use node-redis for session and shopping cart operations.

Repositories encapsulate Redis keys, commands, expiration policies, and atomic operations.

Operations that must check and write in a single step run as Lua scripts (`EVAL`). The scripts live in a `.script.ts` file next to the repository that runs them, for example `modules/cart/repositories/redis/cart-lua.script.ts`; `03-redis.md` specifies each one.

### Repository Boundaries

Use concrete repositories specific to each module and database.

Repository methods should represent meaningful persistence operations required by the application.

Handlers and services coordinate operations involving multiple repositories.

## Transactions

Transaction boundaries are defined at the command handler or coordinating service level.

Repositories participating in the same PostgreSQL transaction must use the same Prisma transaction client.

During checkout, the following operations must be committed within a single PostgreSQL transaction:

- Order and order item creation.
- Stock validation and updates.
- Version increments.
- Corresponding outbox events.

Stock updates must preserve inventory consistency under concurrent purchases.

Redis cart cleanup occurs after the PostgreSQL transaction commits.

## Transactional Outbox

Business data and corresponding outbox events are persisted within the same PostgreSQL transaction. Command handlers write events with `appendOutboxEvent` (`read-models/outbox/outbox-events-postgres.repository.ts`), passing the transaction client that writes the record. The event types are in `read-models/outbox/outbox-event.types.ts`.

The Outbox Worker runs independently from the API and processes pending events asynchronously.

```mermaid
flowchart LR
    CH[Command Handler] --> TX[PostgreSQL Transaction]

    TX --> DATA[Business Data]
    TX --> OUTBOX[Outbox Events]

    OUTBOX -->|Polling| W[Outbox Worker]
    W -->|Read current state| DATA
    W -->|Update projections| MONGO[(MongoDB)]
    W -->|Mark processed| OUTBOX
```

The worker retrieves the current PostgreSQL state, updates the corresponding MongoDB projections, and records the event processing result.

Projection operations must support safe reprocessing.

The initial architecture uses a single worker process.

## Read Models

`src/read-models/` owns everything about the MongoDB views: their schemas, how they are built from PostgreSQL, and the outbox that triggers it. Each view has its own folder.

```text
read-models/
├── read-models.module.ts               # view models, for queries and projection
├── projection.module.ts                # projection providers, for the worker and the rebuild
├── projector.service.ts                # routes each aggregate type to its projector
├── projection-rebuild.service.ts       # path A of the rebuild, used by the CLI
├── view-projector.types.ts             # ViewProjector contract
├── view-indexes.service.ts             # schema indexes and search index of every view
├── save-view.util.ts                   # replace unless MongoDB holds a newer version
├── outbox/
│   ├── outbox-event.types.ts
│   └── outbox-events-postgres.repository.ts
├── products/
│   ├── product-view.schema.ts          # ProductView, schema, indexes, search index, model token
│   ├── product-rows-postgres.repository.ts  # load-products query and ProductRow
│   ├── product-view.mapper.ts          # ProductRow → ProductView
│   ├── product-views-mongodb.repository.ts  # save, delete, indexes
│   └── product.projector.ts            # load + apply for PRODUCT
├── categories/                         # same shape
└── orders/                             # same shape
```

| Module             | Imported by                    | Provides                                                                |
| ------------------ | ------------------------------ | ----------------------------------------------------------------------- |
| `ReadModelsModule` | business modules, projection   | Mongoose models of the views                                            |
| `ProjectionModule` | `apps/worker`, the rebuild     | `ProjectorService`, `ProjectionRebuildService`, `ViewIndexesService`, `OutboxEventsPostgresRepository` |

The API does not import `ProjectionModule`.

Each projector implements `ViewProjector`: `load` reads PostgreSQL only, and `apply` replaces or deletes the view document. They are separate so the worker can tell PostgreSQL failures, which abort the batch, from view failures, which count as a failed attempt of the event. Projectors reread the current state, never the event content, so projecting the same aggregate again is safe.

The worker and the rebuild process must reuse the same transformation logic and projection definitions.

## Configuration

`src/config/` reads and validates the environment variables of the API, the worker and the database connections. Each entrypoint calls `loadEnv()` (`config/env.util.ts`) once, which loads `.env` when it exists. The settings are read and validated by:

| File                 | Settings                                  |
| -------------------- | ----------------------------------------- |
| `http.config.ts`     | `HTTP_CONFIG` provider of the API         |
| `worker.config.ts`   | `WORKER_CONFIG` provider of the worker    |
| `database.config.ts` | Connection URLs, read by `infrastructure/` |

Document required variables in `backend/.env.example`.

| Variable          | Use                                                                    |
| ----------------- | ---------------------------------------------------------------------- |
| `PORT`            | HTTP port; defaults to `3000`                                          |
| `FRONTEND_ORIGIN` | Exact front-end origin for CORS and the `Origin` check, without a path |
| `COOKIE_SECURE`   | `Secure` attribute of the session cookie; defaults to `true`           |
| `POSTGRES_URL`    | PostgreSQL connection URL                                              |
| `MONGODB_URL`     | MongoDB connection URL                                                 |
| `REDIS_URL`       | Redis connection URL                                                   |

The worker uses only `POSTGRES_URL` and `MONGODB_URL`, plus:

| Variable                  | Use                                                                        |
| ------------------------- | -------------------------------------------------------------------------- |
| `WORKER_POLL_INTERVAL_MS` | Wait when no events remain or a rebuild holds the lock; defaults to `1000` |
| `WORKER_RETRY_DELAY_MS`   | Wait after a failed cycle; defaults to `5000`                              |
| `WORKER_BATCH_SIZE`       | Events per batch transaction, 1 to 500; defaults to `50`                   |

The scripts read `ADMIN_*`, `CATALOG_API_URL` and `DUMMYJSON_URL`; see `02-dummyjson-extraction.md`.

Database connections support local installations, containers, and remote database services.

## Related Specifications

- [Backend Overview](README.md)
- [PostgreSQL Model](01-postgres-model.md)
- [DummyJSON Extraction](02-dummyjson-extraction.md)
- [Redis](03-redis.md)
- [MongoDB Model](04-mongodb-model.md)
- [MongoDB Reprocessing](05-mongodb-reprocessing.md)
- [API Contract](06-api-contract.md)
