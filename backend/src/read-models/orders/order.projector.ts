import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../infrastructure/postgres/generated/client.js';
import type { ViewProjector } from '../view-projector.types.js';
import { OrderRowsPostgresRepository } from './order-rows-postgres.repository.js';
import type { OrderRow } from './order-rows-postgres.repository.js';
import { toOrderView } from './order-view.mapper.js';
import { OrderViewsMongoRepository } from './order-views-mongodb.repository.js';

/** Projects `ORDER` events into the `orders` view. */
@Injectable()
export class OrderProjector implements ViewProjector<OrderRow> {
  constructor(
    private readonly rows: OrderRowsPostgresRepository,
    private readonly views: OrderViewsMongoRepository,
  ) {}

  async load(db: Prisma.TransactionClient, id: string): Promise<OrderRow | undefined> {
    return (await this.rows.load(db, [id])).at(0);
  }

  async apply(id: string, row: OrderRow | undefined): Promise<void> {
    await (row === undefined ? this.views.delete(id) : this.views.save(toOrderView(row)));
  }
}
