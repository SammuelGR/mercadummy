import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import SiteHeader from '@/components/site-header';
import { fetchCatalogPage, fetchCategories } from '@/services/catalog';
import type { ProductPageParam } from '@/types/catalog';
import CatalogFilters from './components/catalog-filters';
import CatalogSearch from './components/catalog-search';
import ProductGrid from './components/product-grid';
import { useCatalogFilters } from './hooks/use-catalog-filters';

export default function HomePage() {
  const { t } = useTranslation('common');
  const filterState = useCatalogFilters();
  const filters = useMemo(() => filterState.filters, [filterState.filters]);

  const categoriesQuery = useQuery({
    queryKey: ['catalog', 'categories'],
    queryFn: ({ signal }) => fetchCategories(signal),
  });

  const productsQuery = useInfiniteQuery({
    queryKey: ['catalog', 'products', filters],
    initialPageParam: { searchTerm: filters.search, cursor: undefined } as ProductPageParam,
    queryFn: ({ pageParam, signal }) => fetchCatalogPage(filters, pageParam.searchTerm, pageParam.cursor, signal),
    getNextPageParam: (lastPage): ProductPageParam | undefined =>
      lastPage.nextCursor ? { searchTerm: lastPage.matchedSearchTerm, cursor: lastPage.nextCursor } : undefined,
  });

  const products = productsQuery.data?.pages.flatMap((page) => page.items) ?? [];
  const matchedSearchTerm = productsQuery.data?.pages[0]?.matchedSearchTerm ?? filters.search;
  const relatedSearchFound = Boolean(filters.search && matchedSearchTerm !== filters.search);

  return (
    <div className="min-h-screen bg-[#100E17] text-[#F6F2FA]">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <section className="mb-10 flex flex-col justify-between gap-8 rounded-2xl border border-[#3B344B] bg-[#191623] p-6 sm:p-9 lg:flex-row lg:items-end lg:p-12">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#F291C3]">{t('catalog.eyebrow')}</p>
            <h1 className="text-3xl font-bold tracking-tight text-[#F6F2FA] sm:text-4xl lg:text-5xl">
              {t('catalog.title')}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-[#BEB4CB] sm:text-base">{t('catalog.intro')}</p>
          </div>
          <CatalogSearch value={filterState.searchInput} onChange={filterState.setSearchInput} />
        </section>

        <section aria-labelledby="catalog-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#BEB4CB]">
                {t('catalog.collectionLabel')}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight" id="catalog-heading">
                {t('catalog.collectionTitle')}
              </h2>
            </div>
            <p className="text-sm text-[#BEB4CB]" aria-live="polite">
              {productsQuery.isPending ? t('common.loading') : t('catalog.resultCount', { count: products.length })}
              {relatedSearchFound && (
                <span className="ml-2 text-[#F291C3]">
                  {t('catalog.relatedResults', { original: filters.search, matched: matchedSearchTerm })}
                </span>
              )}
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
            <CatalogFilters
              categories={categoriesQuery.data ?? []}
              isLoadingCategories={categoriesQuery.isPending}
              categoryError={categoriesQuery.isError}
              selectedCategory={filterState.category}
              inStockOnly={filterState.inStock}
              hasFilters={filterState.hasFilters}
              onCategoryChange={filterState.setCategory}
              onInStockChange={filterState.setInStock}
              onClear={filterState.clearFilters}
              onRetryCategories={() => void categoriesQuery.refetch()}
            />

            <div className="min-w-0">
              <ProductGrid
                products={products}
                isLoading={productsQuery.isPending}
                isError={productsQuery.isError}
                isFetchingMore={productsQuery.isFetchingNextPage}
                isLoadMoreError={productsQuery.isFetchNextPageError}
                hasNextPage={Boolean(productsQuery.hasNextPage)}
                onRetry={() => void productsQuery.refetch()}
                onRetryLoadMore={() => void productsQuery.fetchNextPage()}
                onLoadMore={() => void productsQuery.fetchNextPage()}
                onClearFilters={filterState.clearFilters}
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#3B344B] bg-[#191623]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-[#BEB4CB] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span className="font-semibold text-[#F6F2FA]">{t('appName')}</span>
          <span>{t('catalog.footer')}</span>
        </div>
      </footer>
    </div>
  );
}
