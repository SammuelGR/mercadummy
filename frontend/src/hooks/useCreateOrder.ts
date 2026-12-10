import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/services/api';
import { createOrder } from '@/services/orders';

import { cartKeys } from './useCart';
import { ordersKeys } from './useOrders';
import { productKeys } from './useProducts';
import { useSession } from './useSession';

export function useCreateOrder() {
  const queryClient = useQueryClient();
  const { user } = useSession();

  const mutation = useMutation({
    mutationFn: createOrder,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: cartKeys.all }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
        queryClient.invalidateQueries({ queryKey: ordersKeys.all }),
      ]);
    },
    onError: async (error) => {
      if (error instanceof ApiError && error.status === 409) {
        await queryClient.invalidateQueries({ queryKey: cartKeys.byUser(user?.id) });
      }
    },
  });

  return {
    createOrder: mutation.mutateAsync,
    data: mutation.data,
    error: mutation.error,
    isPending: mutation.isPending,
    reset: mutation.reset,
  };
}
