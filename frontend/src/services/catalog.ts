import type { CatalogFilters, Category, ProductDetails, ProductPage } from '@/types/catalog';
import { getRelatedSearchTerms } from '@/utils/catalog-search';

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');

interface CategoryListResponse {
  items: Category[];
}

interface ProductListResponse {
  items: ProductPage['items'];
  nextCursor: string | null;
}

export async function fetchCategories(signal?: AbortSignal): Promise<Category[]> {
  const response = await fetch(`${API_URL}/categories`, { credentials: 'include', signal });
  if (!response.ok) throw new Error('categories-request-failed');
  const result = (await response.json()) as CategoryListResponse;
  return result.items;
}

export async function fetchCatalogPage(
  filters: CatalogFilters,
  searchTerm: string,
  cursor?: string,
  signal?: AbortSignal,
): Promise<ProductPage> {
  const directPage = await requestProductPage(filters, searchTerm, cursor, signal);
  if (cursor || directPage.items.length > 0 || !searchTerm.trim()) {
    return { ...directPage, matchedSearchTerm: searchTerm };
  }

  for (const relatedTerm of getRelatedSearchTerms(searchTerm)) {
    const relatedPage = await requestProductPage(filters, relatedTerm, undefined, signal);
    if (relatedPage.items.length > 0) return { ...relatedPage, matchedSearchTerm: relatedTerm };
  }

  return { ...directPage, matchedSearchTerm: searchTerm };
}

export async function fetchProductDetails(id: string, signal?: AbortSignal): Promise<ProductDetails> {
  const response = await fetch(`${API_URL}/products/${encodeURIComponent(id)}`, { credentials: 'include', signal });
  if (response.status === 404) throw new Error('product-not-found');
  if (!response.ok) throw new Error('product-request-failed');
  return (await response.json()) as ProductDetails;
}

async function requestProductPage(
  filters: CatalogFilters,
  searchTerm: string,
  cursor?: string,
  signal?: AbortSignal,
): Promise<ProductListResponse> {
  const searchParams = new URLSearchParams({ limit: '12' });
  if (searchTerm.trim()) searchParams.set('search', searchTerm.trim());
  if (filters.category) searchParams.set('category', filters.category);
  if (filters.inStock) searchParams.set('inStock', 'true');
  if (cursor) searchParams.set('cursor', cursor);

  const response = await fetch(`${API_URL}/products?${searchParams.toString()}`, {
    credentials: 'include',
    signal,
  });

  if (!response.ok) throw new Error('products-request-failed');
  return (await response.json()) as ProductListResponse;
}
