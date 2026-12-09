import type { Product, ProductDetail } from '@/types/product';

import { apiFetch, type ListResponse } from './api';

export type ProductsParams = {
  search?: string;
  category?: string;
  inStock?: boolean;
  cursor?: string;
  limit?: number;
};

export type ProductsResponse = ListResponse<Product> & {
  nextCursor: string | null;
};

export function getProducts(params: ProductsParams = {}, signal?: AbortSignal): Promise<ProductsResponse> {
  return apiFetch<ProductsResponse>('/products', {
    params: {
      search: params.search,
      category: params.category,
      inStock: params.inStock ? true : undefined,
      cursor: params.cursor,
      limit: params.limit,
    },
    signal,
  });
}

export function getProduct(id: string, signal?: AbortSignal): Promise<ProductDetail> {
  return apiFetch<ProductDetail>(`/products/${encodeURIComponent(id)}`, { signal });
}
