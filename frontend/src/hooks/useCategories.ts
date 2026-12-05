import { useQuery } from '@tanstack/react-query';

import { getCategories } from '@/services/categories';

export const categoryKeys = {
  all: ['categories'] as const,
};

export function useCategories() {
  const query = useQuery({
    queryKey: categoryKeys.all,
    queryFn: ({ signal }) => getCategories(signal),
    staleTime: Infinity,
  });

  return {
    categories: query.data?.items ?? [],
    isLoading: query.isLoading,
  };
}
