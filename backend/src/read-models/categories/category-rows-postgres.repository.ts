import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../infrastructure/postgres/generated/client.js';

/** Row of the `load-categories` query. */
export interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  version: number;
}

/** The `load-categories` query, shared by the worker and the rebuild. */
@Injectable()
export class CategoryRowsPostgresRepository {
  load(db: Prisma.TransactionClient, ids: string[]): Promise<CategoryRow[]> {
    return db.$queryRaw<CategoryRow[]>`
      SELECT id, slug, name, version
      FROM categories
      WHERE id = ANY(${ids}::uuid[])
    `;
  }
}
