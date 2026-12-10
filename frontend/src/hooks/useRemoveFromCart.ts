import { removeCartItem } from '@/services/cart';

import { useCartMutation } from './useCartMutation';

export function useRemoveFromCart() {
  const mutation = useCartMutation({
    mutationFn: removeCartItem,
  });

  return {
    removeFromCart: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}
