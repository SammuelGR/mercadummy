import { useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/services/api';
import { updateCartItemQuantity } from '@/services/cart';

import { useCartMutation } from './useCartMutation';

const STALE_CART_ERROR_CODES = new Set(['INSUFFICIENT_STOCK', 'PRODUCT_NOT_FOUND', 'CART_ITEM_NOT_FOUND']);

export function useUpdateCartItemQuantity() {
  const queryClient = useQueryClient();

  const mutation = useCartMutation({
    mutationFn: updateCartItemQuantity,
    onError: (error, cartKey) => {
      if (error instanceof ApiError && STALE_CART_ERROR_CODES.has(error.code)) {
        void queryClient.invalidateQueries({ queryKey: cartKey });
      }
    },
  });

  return {
    updateQuantity: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}
