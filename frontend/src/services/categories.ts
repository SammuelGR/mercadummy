import type { Category } from '@/types/category';

import { apiFetch, type ListResponse } from './api';

export function getCategories(signal?: AbortSignal): Promise<ListResponse<Category>> {
  return apiFetch<ListResponse<Category>>('/categories', { signal });
}
