import { useQuery } from '@tanstack/react-query';

import { getOrders } from '@/services/orders';

import { useSession } from './useSession';

export const ordersKeys = {
  all: ['orders'] as const,
  byUser: (userId: string | undefined) => ['orders', userId] as const,
};

export function useOrders() {
  const { user } = useSession();

  const query = useQuery({
    queryKey: ordersKeys.byUser(user?.id),
    queryFn: ({ signal }) => getOrders(signal),
    enabled: Boolean(user),
  });

  return {
    orders: query.data?.items ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
