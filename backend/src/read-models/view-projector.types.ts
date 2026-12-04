import type { Prisma } from '../infrastructure/postgres/generated/client.js';

/**
 * Projects one aggregate type into its MongoDB view by rereading its current state in PostgreSQL, never by
 * applying event content, so projecting the same aggregate again is safe.
 *
 * `load` and `apply` are separate so callers can tell PostgreSQL failures from view failures.
 */
export interface ViewProjector<Row> {
  /** Reads PostgreSQL only; undefined when the record no longer exists. */
  load(db: Prisma.TransactionClient, id: string): Promise<Row | undefined>;
  /** Replaces the view document with the transformed row, or deletes it when the row is undefined. */
  apply(id: string, row: Row | undefined): Promise<void>;
}
