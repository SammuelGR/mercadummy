import { useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/services/api';
import { addCartItem } from '@/services/cart';

import { useCartMutation } from './useCartMutation';

export function useAddToCart() {
  const queryClient = useQueryClient();

  const mutation = useCartMutation({
    mutationFn: addCartItem,
    onError: async (error, cartKey) => {
      if (!(error instanceof ApiError) || error.status === 503) {
        await queryClient.invalidateQueries({ queryKey: cartKey });
      }
    },
  });

  return {
    addToCart: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}
