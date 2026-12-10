import { Injectable } from '@nestjs/common';
import type { SqlQueryable } from '../../infrastructure/postgres/sql-queryable.types.js';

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
  load(db: SqlQueryable, ids: string[]): Promise<CategoryRow[]> {
    return db.$queryRaw<CategoryRow[]>`
      SELECT id, slug, name, version
      FROM categories
      WHERE id = ANY(${ids}::uuid[])
    `;
  }
}
