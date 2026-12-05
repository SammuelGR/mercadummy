import { queryOptions, useQuery } from '@tanstack/react-query';

import { getCurrentUser } from '@/services/auth';

const SESSION_STALE_TIME_MS = 5 * 60_000;

export const authKeys = {
  session: ['auth', 'session'] as const,
};

export const sessionQueryOptions = queryOptions({
  queryKey: authKeys.session,
  queryFn: ({ signal }) => getCurrentUser(signal),
  staleTime: SESSION_STALE_TIME_MS,
});

export function useSession() {
  const query = useQuery(sessionQueryOptions);

  return {
    user: query.data ?? null,
    isAuthenticated: Boolean(query.data),
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
