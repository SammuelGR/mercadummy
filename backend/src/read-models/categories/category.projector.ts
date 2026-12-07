import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../infrastructure/postgres/generated/client.js';
import type { ViewProjector } from '../view-projector.types.js';
import { CategoryRowsPostgresRepository } from './category-rows-postgres.repository.js';
import type { CategoryRow } from './category-rows-postgres.repository.js';
import { toCategoryView } from './category-view.mapper.js';
import { CategoryViewsMongoRepository } from './category-views-mongodb.repository.js';

/** Projects `CATEGORY` events into the `categories` view. */
@Injectable()
export class CategoryProjector implements ViewProjector<CategoryRow> {
  constructor(
    private readonly rows: CategoryRowsPostgresRepository,
    private readonly views: CategoryViewsMongoRepository,
  ) {}

  async load(db: Prisma.TransactionClient, id: string): Promise<CategoryRow | undefined> {
    return (await this.rows.load(db, [id])).at(0);
  }

  async apply(id: string, row: CategoryRow | undefined): Promise<void> {
    await (row === undefined ? this.views.delete(id) : this.views.save(toCategoryView(row)));
  }
}
