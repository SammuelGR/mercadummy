import { useMutation, useQueryClient } from '@tanstack/react-query';

import { logout } from '@/services/auth';

import { cartKeys } from './useCart';
import { ordersKeys } from './useOrders';
import { authKeys } from './useSession';

export function useLogout() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(authKeys.session, null);
      queryClient.removeQueries({ queryKey: cartKeys.all });
      queryClient.removeQueries({ queryKey: ordersKeys.all });
    },
  });

  return {
    logout: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}
