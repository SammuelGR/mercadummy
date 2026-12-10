import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Cart } from '@/types/cart';

import { cartKeys } from './useCart';
import { useSession } from './useSession';

type CartMutationOptions<TVariables> = {
  mutationFn: (variables: TVariables) => Promise<Cart>;
  onError?: (error: Error, cartKey: ReturnType<typeof cartKeys.byUser>) => Promise<void> | void;
};

let pendingCartMutation: Promise<unknown> = Promise.resolve();

function serializeCartMutation<T>(task: () => Promise<T>): Promise<T> {
  const result = pendingCartMutation.then(task, task);
  pendingCartMutation = result.catch(() => undefined);

  return result;
}

export function useCartMutation<TVariables>({ mutationFn, onError }: CartMutationOptions<TVariables>) {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const cartKey = cartKeys.byUser(user?.id);

  return useMutation({
    mutationFn: (variables: TVariables) =>
      serializeCartMutation(async () => {
        await queryClient.cancelQueries({ queryKey: cartKey });
        const updatedCart = await mutationFn(variables);
        await queryClient.cancelQueries({ queryKey: cartKey });

        return updatedCart;
      }),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(cartKey, updatedCart);
    },
    onError: (error) => onError?.(error, cartKey),
  });
}
