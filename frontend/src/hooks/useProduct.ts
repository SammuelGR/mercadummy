import { useQuery } from '@tanstack/react-query';

import { ApiError } from '@/services/api';
import { getProduct } from '@/services/products';

import { PRODUCTS_STALE_TIME_MS, productKeys } from './useProducts';

export function useProduct(productId: string) {
  const query = useQuery({
    queryKey: productKeys.detail(productId),
    queryFn: ({ signal }) => getProduct(productId, signal),
    staleTime: PRODUCTS_STALE_TIME_MS,
  });

  const isNotFound =
    query.error instanceof ApiError && (query.error.code === 'PRODUCT_NOT_FOUND' || query.error.status === 404);

  return {
    product: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    isNotFound,
    refetch: query.refetch,
  };
}
