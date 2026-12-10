import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Connection, Schema } from 'mongoose';
import type { Pool, PoolClient } from 'pg';
import { MONGODB_CONNECTION } from '../infrastructure/mongodb/mongo.module.js';
import { PostgresSessionClient } from '../infrastructure/postgres/postgres-session.client.js';
import { POSTGRES_POOL } from '../infrastructure/postgres/postgres.module.js';
import type { SqlQueryable } from '../infrastructure/postgres/sql-queryable.types.js';
import { CategoryRowsPostgresRepository } from './categories/category-rows-postgres.repository.js';
import { toCategoryView } from './categories/category-view.mapper.js';
import { categoryViewSchema } from './categories/category-view.schema.js';
import { OrderRowsPostgresRepository } from './orders/order-rows-postgres.repository.js';
import { toOrderView } from './orders/order-view.mapper.js';
import { orderViewSchema } from './orders/order-view.schema.js';
import { PROJECTION_LOCK_KEY } from './outbox/outbox-events-postgres.repository.js';
import { ProductRowsPostgresRepository } from './products/product-rows-postgres.repository.js';
import { toProductView } from './products/product-view.mapper.js';
import { productViewSchema } from './products/product-view.schema.js';
import { ViewIndexesService } from './view-indexes.service.js';

/** Collections the rebuild can copy; `products` also re-syncs the search index after the swap. */
export type RebuildTarget = 'categories' | 'products' | 'orders';

export const rebuildTargets: readonly RebuildTarget[] = ['categories', 'products', 'orders'];

/** Ids of one copy batch. */
const batchSize = 500;

/** First id of the `id` ordering, so the first batch starts before every UUID. */
const firstId = '00000000-0000-0000-0000-000000000000';

const tempSuffix = '_rebuild';

type MongoDatabase = NonNullable<Connection['db']>;

/**
 * Path A of the MongoDB reprocessing: rebuilds the views into temporary collections from a consistent read of
 * PostgreSQL, then swaps the collections. It uses the same `load-*` queries, mappers and indexes as the worker.
 *
 * A single PostgreSQL session holds the exclusive advisory lock and the `REPEATABLE READ` snapshot from the
 * begin to the commit; the worker takes its shared lock per transaction, so it stays blocked and resumes when
 * the lock is released. See `docs/backend/05-mongodb-reprocessing.md`.
 */
@Injectable()
export class ProjectionRebuildService {
  private readonly logger = new Logger(ProjectionRebuildService.name);

  constructor(
    @Inject(POSTGRES_POOL) private readonly pool: Pool,
    @Inject(MONGODB_CONNECTION) private readonly connection: Connection,
    private readonly categoryRows: CategoryRowsPostgresRepository,
    private readonly productRows: ProductRowsPostgresRepository,
    private readonly orderRows: OrderRowsPostgresRepository,
    private readonly viewIndexes: ViewIndexesService,
  ) {}

  async run(targets: readonly RebuildTarget[]): Promise<void> {
    if (targets.length === 0) {
      throw new Error('No collection was selected for the rebuild.');
    }

    await this.connection.asPromise();
    const db = this.connection.db;
    if (db === undefined) {
      throw new Error('The MongoDB connection is not ready.');
    }

    const client = await this.pool.connect();
    const session = new PostgresSessionClient(client);
    let locked = false;

    try {
      this.logger.log('Waiting for the exclusive projection lock; the worker stays blocked while it is held.');
      await this.lock(client);
      locked = true;
      this.logger.log('Exclusive projection lock acquired.');

      await this.prepareCollections(db, targets);
      await this.copyIntoSnapshot(session, db, targets);
      // Only a committed snapshot may replace the current collections.
      await this.swapCollections(db, targets);
      await this.retryFailedEvents(client);

      if (targets.includes('products')) {
        await this.syncSearchIndex();
      }

      this.logger.log(`Projection rebuild finished for: ${targets.join(', ')}.`);
    } finally {
      if (locked) {
        await this.unlock(client);
      }
      client.release();
    }
  }

  private async lock(client: PoolClient): Promise<void> {
    await client.query('SELECT pg_advisory_lock($1)', [PROJECTION_LOCK_KEY]);
  }

  private async unlock(client: PoolClient): Promise<void> {
    try {
      const result = await client.query<{ unlocked: boolean }>('SELECT pg_advisory_unlock($1) AS unlocked', [
        PROJECTION_LOCK_KEY,
      ]);
      if (!result.rows[0]?.unlocked) {
        this.logger.warn('This session did not hold the projection lock at release time.');
      }
    } catch (error) {
      this.logger.warn(`The projection lock could not be released: ${describe(error)}`);
    }
  }

  /** Drops leftovers and creates every temporary collection with its schema indexes, even when it will be empty. */
  private async prepareCollections(db: MongoDatabase, targets: readonly RebuildTarget[]): Promise<void> {
    for (const target of targets) {
      const temp = tempName(target);
      await this.dropCollectionIfExists(db, temp);
      await db.createCollection(temp);

      const indexes = viewSchema(target)
        .indexes()
        .map(([key, { name, unique }]) => ({
          key: key as unknown as Record<string, 1 | -1>,
          ...(name === undefined ? {} : { name }),
          ...(unique === true ? { unique: true } : {}),
        }));
      if (indexes.length > 0) {
        await db.collection(temp).createIndexes(indexes);
      }
      this.logger.log(`Prepared the ${temp} collection.`);
    }
  }

  /** Opens the snapshot, copies every selected collection and checks the counts before committing. */
  private async copyIntoSnapshot(
    session: PostgresSessionClient,
    db: MongoDatabase,
    targets: readonly RebuildTarget[],
  ): Promise<void> {
    await session.$queryRaw`BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY`;

    try {
      for (const target of targets) {
        await this.copyTarget(session, db, target);
      }
      await this.assertCounts(session, db, targets);
      await session.$queryRaw`COMMIT`;
    } catch (error) {
      await session.$queryRaw`ROLLBACK`.catch(() => undefined);
      throw error;
    }
  }

  private async copyTarget(session: PostgresSessionClient, db: MongoDatabase, target: RebuildTarget): Promise<void> {
    switch (target) {
      case 'categories':
        return this.copy(session, db, {
          target,
          load: (source, ids) => this.categoryRows.load(source, ids),
          toView: toCategoryView,
        });
      case 'products':
        return this.copy(session, db, {
          target,
          load: (source, ids) => this.productRows.load(source, ids),
          toView: toProductView,
        });
      case 'orders':
        return this.copy(session, db, {
          target,
          load: (source, ids) => this.orderRows.load(source, ids),
          toView: toOrderView,
        });
    }
  }

  /**
   * Copies `target` in id batches into its temporary collection. The transformation is the mapper shared with
   * the worker, so both paths produce the same documents.
   */
  private async copy<Row extends { id: string }>(
    session: PostgresSessionClient,
    db: MongoDatabase,
    job: {
      target: RebuildTarget;
      load(source: SqlQueryable, ids: string[]): Promise<Row[]>;
      toView(row: Row): unknown;
    },
  ): Promise<void> {
    const temp = tempName(job.target);
    let lastId = firstId;
    let copied = 0;

    for (;;) {
      const ids = await this.idsAfter(session, job.target, lastId);
      if (ids.length === 0) {
        return;
      }

      const rows = await job.load(
        session,
        ids.map((row) => row.id),
      );
      if (rows.length > 0) {
        const views = rows.map((row) => job.toView(row));
        await db.collection(temp).insertMany(views as unknown as Record<string, unknown>[], { ordered: true });
        copied += rows.length;
        this.logger.log(`${job.target}: ${String(copied)} document(s) copied to ${temp}.`);
      }

      // The batch ids, not the loaded rows, advance the cursor: an id without a row must not loop forever.
      lastId = ids.at(-1)?.id ?? lastId;
    }
  }

  /** Ids of the next batch, loaded with the `rebuild-ids-*` queries of the reprocessing document. */
  private idsAfter(session: PostgresSessionClient, target: RebuildTarget, lastId: string): Promise<{ id: string }[]> {
    switch (target) {
      case 'categories':
        return session.$queryRaw<{ id: string }[]>`
          SELECT id FROM categories WHERE id > ${lastId}::uuid ORDER BY id LIMIT ${batchSize}
        `;
      case 'products':
        return session.$queryRaw<{ id: string }[]>`
          SELECT id FROM products WHERE id > ${lastId}::uuid ORDER BY id LIMIT ${batchSize}
        `;
      case 'orders':
        return session.$queryRaw<{ id: string }[]>`
          SELECT id FROM orders WHERE id > ${lastId}::uuid ORDER BY id LIMIT ${batchSize}
        `;
    }
  }

  /** The temporary collection must hold as many documents as the table, or the rebuild aborts. */
  private async assertCounts(
    session: PostgresSessionClient,
    db: MongoDatabase,
    targets: readonly RebuildTarget[],
  ): Promise<void> {
    const rows = await session.$queryRaw<{ categories: number; products: number; orders: number }[]>`
      SELECT (SELECT count(*) FROM categories)::int AS categories,
             (SELECT count(*) FROM products)::int AS products,
             (SELECT count(*) FROM orders)::int AS orders
    `;
    const counts = rows.at(0);
    if (counts === undefined) {
      throw new Error('The count check returned no row.');
    }

    for (const target of targets) {
      const rebuilt = await db.collection(tempName(target)).countDocuments();
      const source = counts[target];
      if (rebuilt !== source) {
        throw new Error(
          `${target}: ${String(rebuilt)} document(s) in ${tempName(target)} but ${String(source)} row(s) in PostgreSQL. ` +
            'An order without items is not projected by `load-orders`; investigate before rebuilding.',
        );
      }
      this.logger.log(`${target}: ${String(rebuilt)} document(s) match the PostgreSQL count.`);
    }
  }

  private async swapCollections(db: MongoDatabase, targets: readonly RebuildTarget[]): Promise<void> {
    for (const target of targets) {
      const temp = tempName(target);
      // Each rename replaces the current collection and takes the indexes from the temporary one.
      await db.collection(temp).rename(target, { dropTarget: true });
      this.logger.log(`Swapped ${temp} into ${target}.`);
    }
  }

  /** Reactivates events that exhausted their attempts, as step 7 of path A. */
  private async retryFailedEvents(client: PoolClient): Promise<void> {
    const result = await client.query(
      'UPDATE outbox_events SET attempts = 0, last_error = NULL WHERE processed_at IS NULL AND attempts >= 10',
    );
    this.logger.log(`${String(result.rowCount ?? 0)} failed outbox event(s) reactivated.`);
  }

  /**
   * The search index is not a schema index: it may not follow the renamed collection. Reconciling it after the
   * swap recreates it when needed and is a no-op otherwise.
   */
  private async syncSearchIndex(): Promise<void> {
    try {
      const result = await this.viewIndexes.ensureSearchIndexes();
      this.logger.log(
        result === 'unchanged'
          ? 'The products search index is in place.'
          : `The products search index was ${result}; mongot builds it in the background.`,
      );
    } catch (error) {
      this.logger.error(`The products search index could not be synced after the swap: ${describe(error)}`);
      throw error;
    }
  }

  private async dropCollectionIfExists(db: MongoDatabase, name: string): Promise<void> {
    try {
      await db.dropCollection(name);
    } catch (error) {
      if (!isNamespaceNotFound(error)) {
        throw error;
      }
    }
  }
}

function tempName(target: RebuildTarget): string {
  return `${target}${tempSuffix}`;
}

function viewSchema(target: RebuildTarget): Schema {
  switch (target) {
    case 'categories':
      return categoryViewSchema;
    case 'products':
      return productViewSchema;
    case 'orders':
      return orderViewSchema;
  }
}

/** MongoDB code 26: the collection did not exist. */
function isNamespaceNotFound(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: unknown }).code === 26;
}

function describe(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}
