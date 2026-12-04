import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../infrastructure/postgres/generated/client.js';
import type { ViewProjector } from '../view-projector.types.js';
import { ProductRowsPostgresRepository } from './product-rows-postgres.repository.js';
import type { ProductRow } from './product-rows-postgres.repository.js';
import { toProductView } from './product-view.mapper.js';
import { ProductViewsMongoRepository } from './product-views-mongodb.repository.js';

/** Projects `PRODUCT` events into the `products` view. */
@Injectable()
export class ProductProjector implements ViewProjector<ProductRow> {
  constructor(
    private readonly rows: ProductRowsPostgresRepository,
    private readonly views: ProductViewsMongoRepository,
  ) {}

  async load(db: Prisma.TransactionClient, id: string): Promise<ProductRow | undefined> {
    return (await this.rows.load(db, [id])).at(0);
  }

  async apply(id: string, row: ProductRow | undefined): Promise<void> {
    await (row === undefined ? this.views.delete(id) : this.views.save(toProductView(row)));
  }
}
