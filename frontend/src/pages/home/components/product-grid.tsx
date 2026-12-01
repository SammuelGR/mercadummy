import { useTranslation } from 'react-i18next';
import type { Product } from '@/types/catalog';
import ProductCard from './product-card';

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  isError: boolean;
  isFetchingMore: boolean;
  isLoadMoreError: boolean;
  hasNextPage: boolean;
  onRetry: () => void;
  onRetryLoadMore: () => void;
  onLoadMore: () => void;
  onClearFilters: () => void;
}

export default function ProductGrid({
  products,
  isLoading,
  isError,
  isFetchingMore,
  isLoadMoreError,
  hasNextPage,
  onRetry,
  onRetryLoadMore,
  onLoadMore,
  onClearFilters,
}: ProductGridProps) {
  const { t } = useTranslation();

  if (isLoading) return <ProductGridSkeleton />;
  if (isError)
    return (
      <EmptyState
        title={t('catalog.loadErrorTitle')}
        message={t('catalog.loadErrorMessage')}
        action={t('common.tryAgain')}
        onAction={onRetry}
      />
    );
  if (products.length === 0)
    return (
      <EmptyState
        title={t('catalog.emptyTitle')}
        message={t('catalog.emptyMessage')}
        action={t('catalog.clearFilters')}
        onAction={onClearFilters}
      />
    );

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      {hasNextPage && (
        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#F291C3] px-6 py-2.5 text-sm font-bold text-[#211122] transition-colors hover:bg-[#FFACD5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CFABFF] disabled:opacity-60"
            type="button"
            disabled={isFetchingMore}
            onClick={onLoadMore}
          >
            {isFetchingMore ? t('catalog.loadingMore') : t('catalog.loadMore')}
          </button>
          {isLoadMoreError && (
            <p className="flex items-center gap-3 text-sm text-[#FF9EA7]">
              {t('catalog.moreError')}
              <button className="underline" type="button" onClick={onRetryLoadMore}>
                {t('common.tryAgain')}
              </button>
            </p>
          )}
        </div>
      )}
    </>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4" aria-label="Loading products">
      {Array.from({ length: 8 }, (_, index) => (
        <div className="animate-pulse overflow-hidden rounded-xl border border-[#3B344B] bg-[#191623]" key={index}>
          <div className="aspect-[4/3] bg-[#242031]" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-1/3 rounded bg-[#242031]" />
            <div className="h-4 w-4/5 rounded bg-[#242031]" />
            <div className="h-4 w-1/4 rounded bg-[#242031]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({
  title,
  message,
  action,
  onAction,
}: {
  title: string;
  message: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-[#3B344B] bg-[#191623] px-6 py-12 text-center">
      <span
        className="grid size-12 place-items-center rounded-full bg-[#35203E] text-2xl text-[#F291C3]"
        aria-hidden="true"
      >
        ⌕
      </span>
      <h3 className="mt-4 text-lg font-bold text-[#F6F2FA]">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-[#BEB4CB]">{message}</p>
      <button
        className="mt-5 min-h-10 rounded-lg border border-[#81728F] px-4 text-sm font-semibold text-[#F6F2FA] hover:bg-[#242031]"
        type="button"
        onClick={onAction}
      >
        {action}
      </button>
    </div>
  );
}
