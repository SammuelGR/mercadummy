import { Injectable } from '@nestjs/common';
import { CategoryViewsMongoRepository } from './categories/category-views-mongodb.repository.js';
import { OrderViewsMongoRepository } from './orders/order-views-mongodb.repository.js';
import { ProductViewsMongoRepository } from './products/product-views-mongodb.repository.js';
import type { SearchIndexSync } from './products/product-views-mongodb.repository.js';

/** Indexes of every view, created by the worker on startup and, later, by the rebuild. */
@Injectable()
export class ViewIndexesService {
  constructor(
    private readonly categoryViews: CategoryViewsMongoRepository,
    private readonly productViews: ProductViewsMongoRepository,
    private readonly orderViews: OrderViewsMongoRepository,
  ) {}

  /** Creates the indexes declared in the schema of every view. */
  async createIndexes(): Promise<void> {
    await this.categoryViews.createIndexes();
    await this.productViews.createIndexes();
    await this.orderViews.createIndexes();
  }

  /** Reconciles the search index of the `products` view with its declared definition. */
  ensureSearchIndexes(): Promise<SearchIndexSync> {
    return this.productViews.ensureSearchIndex();
  }
}
