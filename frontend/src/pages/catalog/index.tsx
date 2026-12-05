import { CircleAlert as CircleAlertIcon, SearchX as SearchXIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import StateCard from '@/components/StateCard';
import { useCategories } from '@/hooks/useCategories';
import { useDebounce } from '@/hooks/useDebounce';
import { useProducts } from '@/hooks/useProducts';

import CatalogList from './CatalogList';
import SearchField from './SearchField';
import Sidebar from './Sidebar';

export default function CatalogPage() {
  const { t } = useTranslation('catalog');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [inStockOnly, setInStockOnly] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const { products, hasNextPage, fetchNextPage, isLoading, isFetchingNextPage, isError, refetch } = useProducts({
    search: debouncedSearch,
    category: selectedCategory,
    inStock: inStockOnly,
  });

  const { categories, isLoading: isCategoriesLoading } = useCategories();

  const hasActiveFilters = Boolean(search.trim() || selectedCategory || inStockOnly);

  function handleClearFilters() {
    setSearch('');
    setSelectedCategory(undefined);
    setInStockOnly(false);
  }

  return (
    <main className="relative min-h-dvh overflow-x-clip bg-radial-[at_50%_0%] from-selected/35 via-background to-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 size-80 rounded-full bg-radial from-accent/15
          via-selected/25 to-transparent blur-3xl sm:size-112"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="space-y-3">
          <header className="space-y-2">
            <h1 className="flex items-center gap-3 text-xs font-medium tracking-[0.25em] text-accent uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-linear-to-r from-transparent to-accent/40" />

              {t('title')}

              <span aria-hidden="true" className="h-px w-8 bg-linear-to-l from-transparent to-accent/40" />
            </h1>

            <p className="text-sm text-text-muted sm:text-base">{t('subtitle')}</p>
          </header>

          <SearchField onChange={setSearch} value={search} />
        </div>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
          <Sidebar
            categories={categories}
            inStockOnly={inStockOnly}
            isLoading={isCategoriesLoading}
            onSelectCategory={setSelectedCategory}
            onToggleInStockOnly={setInStockOnly}
            selectedCategory={selectedCategory}
          />

          {isError ? (
            <StateCard
              action={{ label: t('states.error.retry'), onClick: () => void refetch() }}
              className="min-w-0 flex-1"
              description={t('states.error.description')}
              icon={<CircleAlertIcon aria-hidden="true" className="size-6" />}
              title={t('states.error.title')}
              variant="error"
            />
          ) : !isLoading && products.length === 0 ? (
            <StateCard
              action={
                hasActiveFilters ? { label: t('states.empty.clearFilters'), onClick: handleClearFilters } : undefined
              }
              className="min-w-0 flex-1"
              description={t('states.empty.description')}
              icon={<SearchXIcon aria-hidden="true" className="size-6" />}
              title={t('states.empty.title')}
            />
          ) : (
            <CatalogList
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
              isLoading={isLoading}
              onLoadMore={() => void fetchNextPage()}
              products={products}
            />
          )}
        </div>
      </div>
    </main>
  );
}
