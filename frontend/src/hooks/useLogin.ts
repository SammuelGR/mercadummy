import { useMutation, useQueryClient } from '@tanstack/react-query';

import { login } from '@/services/auth';

import { authKeys } from './useSession';

export function useLogin() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.session, user);
    },
  });

  return {
    login: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}
