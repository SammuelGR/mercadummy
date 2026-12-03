import { Inject, Injectable } from '@nestjs/common';
import type { Model, PipelineStage, QueryFilter } from 'mongoose';
import {
  PRODUCT_VIEW_MODEL,
  productSearchIndex,
  productSearchPaths,
  searchableSpecificationLabels,
} from '../../../../read-models/products/product-view.schema.js';
import type { ProductView } from '../../../../read-models/products/product-view.schema.js';
import type { ProductListView } from '../../mappers/product-responses.mapper.js';
import type { ProductCursor } from '../../product-cursor.util.js';

export interface CatalogCriteria {
  search?: string;
  categorySlug?: string;
  inStockOnly: boolean;
  after?: ProductCursor;
}

const listProjection = { description: 0, images: 0, specifications: 0 } as const;

/**
 * Words of a search term, split like the standard Lucene tokenizer that indexes `title`: letters and digits,
 * keeping apostrophes and periods inside a word ("men's", "3.5") and splitting on anything else ("t-shirt").
 */
const searchWordPattern = /[\p{L}\p{N}]+(?:[.'’][\p{L}\p{N}]+)*/gu;

/** Reads the `products` view. Inactive products stay in the view and are hidden here. */
@Injectable()
export class ProductsMongoRepository {
  constructor(@Inject(PRODUCT_VIEW_MODEL) private readonly products: Model<ProductView>) {}

  /** Active products in catalog order (`createdAt`, then `_id`), after the cursor when there is one. */
  findCatalogPage(criteria: CatalogCriteria, limit: number): Promise<ProductListView[]> {
    return criteria.search === undefined
      ? this.findPage(criteria, limit)
      : this.searchPage(criteria.search, criteria, limit);
  }

  findActiveById(id: string): Promise<ProductView | null> {
    return this.products.findOne({ _id: id, isActive: true }).lean<ProductView>().exec();
  }

  /** Without a search term. Served by the `catalog` and `catalog_by_category` indexes. */
  private findPage(criteria: CatalogCriteria, limit: number): Promise<ProductListView[]> {
    const filter: QueryFilter<ProductView> = { isActive: true };

    if (criteria.categorySlug !== undefined) {
      filter['category.slug'] = criteria.categorySlug;
    }
    if (criteria.inStockOnly) {
      // Includes Low Stock.
      filter.stock = { $gt: 0 };
    }
    if (criteria.after !== undefined) {
      Object.assign(filter, afterCursor(criteria.after));
    }

    return this.products
      .find(filter, listProjection)
      .sort({ createdAt: 1, _id: 1 })
      .limit(limit)
      .lean<ProductListView[]>()
      .exec();
  }

  /**
   * With a search term, through `$search` on the `product_search` index, which also applies the filters and
   * the catalog order. Every word of the term must be the prefix of a word of the title, the description, the
   * brand or the SKU, ignoring case and accents; different words may match different fields. A term without
   * letters or digits finds nothing.
   */
  private async searchPage(search: string, criteria: CatalogCriteria, limit: number): Promise<ProductListView[]> {
    const words = search.match(searchWordPattern) ?? [];
    if (words.length === 0) {
      return [];
    }

    const filter: Record<string, unknown>[] = [{ equals: { path: 'isActive', value: true } }];
    if (criteria.categorySlug !== undefined) {
      filter.push({ equals: { path: 'category.slug', value: criteria.categorySlug } });
    }
    if (criteria.inStockOnly) {
      // Includes Low Stock.
      filter.push({ range: { path: 'stock', gt: 0 } });
    }

    const pipeline: PipelineStage[] = [
      {
        $search: {
          index: productSearchIndex.name,
          compound: { must: words.map(matchAnySearchPath), filter },
          sort: { createdAt: 1, _id: 1 },
        },
      },
    ];
    if (criteria.after !== undefined) {
      // Applied after `$search`, which sorts every match; enough for the catalog's volume.
      pipeline.push({ $match: afterCursor(criteria.after) });
    }
    pipeline.push({ $limit: limit }, { $project: listProjection });

    return this.products.aggregate<ProductListView>(pipeline).exec();
  }
}

/** One word of the term, as the prefix of a word in any searchable field. */
function matchAnySearchPath(query: string): Record<string, unknown> {
  return {
    compound: {
      should: [
        ...productSearchPaths.map((path) => ({ autocomplete: { path, query } })),
        {
          embeddedDocument: {
            path: 'specifications',
            operator: {
              compound: {
                must: [{ autocomplete: { path: 'specifications.value', query } }],
                filter: [{ in: { path: 'specifications.label', value: searchableSpecificationLabels } }],
              },
            },
          },
        },
      ],
      minimumShouldMatch: 1,
    },
  };
}

/** Products after the cursor, in catalog order. */
function afterCursor({ createdAt, id }: ProductCursor): QueryFilter<ProductView> {
  return { $or: [{ createdAt: { $gt: createdAt } }, { createdAt, _id: { $gt: id } }] };
}
