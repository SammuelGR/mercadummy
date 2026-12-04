import { HttpStatus } from '@nestjs/common';
import { Query, QueryHandler } from '@nestjs/cqrs';
import type { IQueryHandler } from '@nestjs/cqrs';
import { ApiException } from '../../../infrastructure/http/api.exception.js';
import type { ProductListResponse } from '../dto/catalog.dto.js';
import { toProductListItem } from '../mappers/product-responses.mapper.js';
import { decodeProductCursor, encodeProductCursor, InvalidProductCursorError } from '../product-cursor.util.js';
import type { CatalogCursor, ProductCursor, SearchCursor } from '../product-cursor.util.js';
import { ProductSearchMongoRepository } from '../repositories/mongo/product-search-mongodb.repository.js';
import { ProductsMongoRepository } from '../repositories/mongo/products-mongodb.repository.js';
import type { CatalogFilters, CatalogPageItem } from '../repositories/mongo/products-mongodb.repository.js';

export interface ListProductsParameters {
  search: string | undefined;
  categorySlug: string | undefined;
  inStockOnly: boolean;
  cursor: string | undefined;
  limit: number;
}

/**
 * One page of the catalog ("Load More"), with the cursor of the next page. Without a search term, products
 * are in catalog order; with one, in relevance order. A cursor only continues the mode that produced it.
 */
export class ListProductsQuery extends Query<ProductListResponse> {
  constructor(readonly parameters: ListProductsParameters) {
    super();
  }
}

@QueryHandler(ListProductsQuery)
export class ListProductsHandler implements IQueryHandler<ListProductsQuery> {
  constructor(
    private readonly products: ProductsMongoRepository,
    private readonly productSearch: ProductSearchMongoRepository,
  ) {}

  async execute({ parameters }: ListProductsQuery): Promise<ProductListResponse> {
    const search = parameters.search === '' ? undefined : parameters.search;
    const after = parameters.cursor === undefined ? undefined : readCursor(parameters.cursor);
    const filters: CatalogFilters = { categorySlug: parameters.categorySlug, inStockOnly: parameters.inStockOnly };

    // One extra product tells whether there is a next page.
    const items =
      search === undefined
        ? await this.products.findCatalogPage(filters, asCatalogCursor(after), parameters.limit + 1)
        : await this.searchPage(search, filters, asSearchCursor(after), parameters.limit + 1);

    const page = items.slice(0, parameters.limit);
    const last = page.at(-1);
    const hasMore = items.length > parameters.limit;

    return {
      items: page.map(({ view }) => toProductListItem(view)),
      nextCursor: hasMore && last !== undefined ? encodeProductCursor(last.cursor) : null,
    };
  }

  private async searchPage(
    search: string,
    filters: CatalogFilters,
    after: SearchCursor | undefined,
    limit: number,
  ): Promise<CatalogPageItem[]> {
    try {
      return await this.productSearch.searchCatalogPage(search, filters, after, limit);
    } catch (error) {
      if (error instanceof InvalidProductCursorError) {
        throw invalidCursorError();
      }
      throw error;
    }
  }
}

function readCursor(cursor: string): ProductCursor {
  const decoded = decodeProductCursor(cursor);
  if (decoded === null) {
    throw invalidCursorError();
  }
  return decoded;
}

function asCatalogCursor(cursor: ProductCursor | undefined): CatalogCursor | undefined {
  if (cursor === undefined || cursor.kind === 'catalog') {
    return cursor;
  }
  throw invalidCursorError();
}

function asSearchCursor(cursor: ProductCursor | undefined): SearchCursor | undefined {
  if (cursor === undefined || cursor.kind === 'search') {
    return cursor;
  }
  throw invalidCursorError();
}

function invalidCursorError(): ApiException {
  return new ApiException(HttpStatus.BAD_REQUEST, {
    code: 'VALIDATION_ERROR',
    message: 'Invalid request data',
    fields: [{ field: 'cursor', message: 'cursor is invalid' }],
  });
}
