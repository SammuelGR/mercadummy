import { QueryClient } from '@tanstack/react-query';

import { ApiError } from '@/services/api';

const MAX_QUERY_RETRIES = 2;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          return false;
        }

        return failureCount < MAX_QUERY_RETRIES;
      },
    },
  },
});
