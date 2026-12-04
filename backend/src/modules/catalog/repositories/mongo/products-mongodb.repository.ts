import { Inject, Injectable } from '@nestjs/common';
import type { Model, QueryFilter } from 'mongoose';
import { PRODUCT_VIEW_MODEL } from '../../../../read-models/products/product-view.schema.js';
import type { ProductView } from '../../../../read-models/products/product-view.schema.js';
import type { ProductListView } from '../../mappers/product-responses.mapper.js';
import type { CatalogCursor, ProductCursor } from '../../product-cursor.util.js';

/** Filters of a catalog page, with or without a search term. */
export interface CatalogFilters {
  categorySlug?: string;
  inStockOnly: boolean;
}

/** A product of a page and the cursor that continues after it. */
export interface CatalogPageItem {
  view: ProductListView;
  cursor: ProductCursor;
}

/** Fields left out of the catalog list (`ProductListView`). */
export const productListProjection = { description: 0, images: 0, specifications: 0 } as const;

/**
 * Reads the `products` view without a search term; the search is in `ProductSearchMongoRepository`.
 * Inactive products stay in the view and are hidden here.
 */
@Injectable()
export class ProductsMongoRepository {
  constructor(@Inject(PRODUCT_VIEW_MODEL) private readonly products: Model<ProductView>) {}

  findActiveById(id: string): Promise<ProductView | null> {
    return this.products.findOne({ _id: id, isActive: true }).lean<ProductView>().exec();
  }

  /**
   * Active products in catalog order (`createdAt`, then `_id`), after the cursor when there is one.
   * Served by the `catalog` and `catalog_by_category` indexes.
   */
  async findCatalogPage(
    filters: CatalogFilters,
    after: CatalogCursor | undefined,
    limit: number,
  ): Promise<CatalogPageItem[]> {
    const filter: QueryFilter<ProductView> = { isActive: true };

    if (filters.categorySlug !== undefined) {
      filter['category.slug'] = filters.categorySlug;
    }
    if (filters.inStockOnly) {
      // Includes Low Stock.
      filter.stock = { $gt: 0 };
    }
    if (after !== undefined) {
      filter.$or = [{ createdAt: { $gt: after.createdAt } }, { createdAt: after.createdAt, _id: { $gt: after.id } }];
    }

    const views = await this.products
      .find(filter, productListProjection)
      .sort({ createdAt: 1, _id: 1 })
      .limit(limit)
      .lean<ProductListView[]>()
      .exec();

    return views.map((view) => ({ view, cursor: { kind: 'catalog', createdAt: view.createdAt, id: view._id } }));
  }
}
