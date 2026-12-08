import { useQuery } from '@tanstack/react-query';

import { getCart } from '@/services/cart';

import { useSession } from './useSession';

export const cartKeys = {
  all: ['cart'] as const,
  byUser: (userId: string | undefined) => ['cart', userId] as const,
};

export function useCart() {
  const { user } = useSession();

  const query = useQuery({
    queryKey: cartKeys.byUser(user?.id),
    queryFn: ({ signal }) => getCart(signal),
    enabled: Boolean(user),
  });

  const items = query.data?.items ?? [];

  return {
    cart: query.data,
    items,
    totalQuantity: query.data?.totalQuantity ?? 0,
    total: query.data?.total ?? 0,
    hasIssues: items.some((item) => item.issue !== undefined),
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
