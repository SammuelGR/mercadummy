import { useMutation, useQueryClient } from '@tanstack/react-query';

import { register } from '@/services/auth';

import { authKeys } from './useSession';

export function useRegister() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: register,
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.session, user);
    },
  });

  return {
    register: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}
