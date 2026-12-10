import { useInfiniteQuery } from '@tanstack/react-query';

import { getProducts } from '@/services/products';

export type ProductFilters = {
  search?: string;
  category?: string;
  inStock?: boolean;
};

export const PRODUCTS_STALE_TIME_MS = 60_000;

export const productKeys = {
  all: ['products'] as const,
  list: (filters: ProductFilters) => [...productKeys.all, filters] as const,
  detail: (id: string) => [...productKeys.all, 'detail', id] as const,
};

export function useProducts(filters: ProductFilters = {}) {
  const normalizedFilters: ProductFilters = {
    search: filters.search?.trim() || undefined,
    category: filters.category || undefined,
    inStock: filters.inStock || undefined,
  };

  const query = useInfiniteQuery({
    queryKey: productKeys.list(normalizedFilters),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      getProducts(
        {
          ...normalizedFilters,
          cursor: pageParam,
        },
        signal,
      ),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: PRODUCTS_STALE_TIME_MS,
  });

  const products = query.data?.pages.flatMap((page) => page.items) ?? [];

  return {
    products,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    isError: query.isError,
    refetch: query.refetch,
  };
}
