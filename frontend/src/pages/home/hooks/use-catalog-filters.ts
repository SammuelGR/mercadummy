import { useMemo, useState } from 'react';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { CatalogFilters } from '@/types/catalog';

export function useCatalogFilters() {
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('');
  const [inStock, setInStock] = useState(false);
  const search = useDebouncedValue(searchInput, 250);
  const filters = useMemo<CatalogFilters>(() => ({ search, category, inStock }), [search, category, inStock]);
  const hasFilters = searchInput.trim().length > 0 || category.length > 0 || inStock;

  function clearFilters() {
    setSearchInput('');
    setCategory('');
    setInStock(false);
  }

  return { searchInput, setSearchInput, filters, category, setCategory, inStock, setInStock, hasFilters, clearFilters };
}
