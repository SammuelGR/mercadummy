import { useTranslation } from 'react-i18next';

import Skeleton from '@/components/Skeleton';
import type { Product } from '@/types/product';

import CatalogListItem from './CatalogListItem';

type CatalogListProps = {
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  isLoading?: boolean;
  onLoadMore?: () => void;
  products: readonly Product[];
};

export default function CatalogList({
  hasNextPage = false,
  isFetchingNextPage = false,
  isLoading = false,
  onLoadMore,
  products,
}: CatalogListProps) {
  const { t } = useTranslation('catalog');

  return (
    <div className="@container min-w-0 max-w-5xl flex-1">
      <ul
        aria-busy={isLoading}
        className="grid grid-cols-1 gap-3 sm:max-w-80 sm:@xl:max-w-163 sm:@xl:grid-cols-2
          sm:@4xl:max-w-246 sm:@4xl:grid-cols-3"
      >
        {isLoading
          ? Array.from({ length: 6 }, (_, index) => (
              <li key={index}>
                <Skeleton className="min-h-40 rounded-xl border border-border/40" />
              </li>
            ))
          : products.map((product) => <CatalogListItem key={product.id} product={product} />)}
      </ul>

      {!isLoading && hasNextPage && (
        <div className="mt-6 flex justify-center sm:max-w-80 sm:@xl:max-w-163 sm:@4xl:max-w-246">
          <button
            className="rounded-full border border-border/50 bg-surface-raised/60 px-6 py-2 text-sm font-medium
              text-text-muted transition-colors duration-150 enabled:hover:border-border enabled:hover:text-text
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60"
            disabled={isFetchingNextPage}
            onClick={onLoadMore}
            type="button"
          >
            {isFetchingNextPage ? t('loadingMore') : t('loadMore')}
          </button>
        </div>
      )}
    </div>
  );
}
