import { Injectable } from '@nestjs/common';
import type { Prisma } from '../infrastructure/postgres/generated/client.js';
import { CategoryProjector } from './categories/category.projector.js';
import { OrderProjector } from './orders/order.projector.js';
import type { OutboxAggregateType } from './outbox/outbox-event.types.js';
import { ProductProjector } from './products/product.projector.js';
import type { ViewProjector } from './view-projector.types.js';

/** Current PostgreSQL state of one aggregate; `row` is undefined when the record no longer exists. */
export interface LoadedAggregate {
  aggregateType: OutboxAggregateType;
  id: string;
  row: unknown;
}

/** Routes each aggregate type to the projector of its view. */
@Injectable()
export class ProjectorService {
  private readonly projectors: Record<OutboxAggregateType, ViewProjector<unknown>>;

  constructor(categories: CategoryProjector, products: ProductProjector, orders: OrderProjector) {
    this.projectors = { CATEGORY: categories, PRODUCT: products, ORDER: orders };
  }

  /** Reads PostgreSQL only; kept apart from `apply` so callers can tell PostgreSQL failures from view failures. */
  async load(db: Prisma.TransactionClient, aggregateType: OutboxAggregateType, id: string): Promise<LoadedAggregate> {
    return { aggregateType, id, row: await this.projectors[aggregateType].load(db, id) };
  }

  /** Writes the loaded state to the view of its aggregate type. */
  apply(loaded: LoadedAggregate): Promise<void> {
    return this.projectors[loaded.aggregateType].apply(loaded.id, loaded.row);
  }
}
