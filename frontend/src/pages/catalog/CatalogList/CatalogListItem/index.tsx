import { Link, useNavigate } from '@tanstack/react-router';
import { ShoppingCart as ShoppingCartIcon, Star as StarIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useAddToCart } from '@/hooks/useAddToCart';
import { useSession } from '@/hooks/useSession';
import type { AvailabilityStatus, Product } from '@/types/product';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/formatters/currency';

type CatalogListItemProps = {
  product: Product;
};

const availability = {
  'In Stock': { label: 'availability.inStock', style: 'bg-success/10 text-success' },
  'Low Stock': { label: 'availability.lowStock', style: 'bg-warning/10 text-warning' },
  'Out of Stock': { label: 'availability.outOfStock', style: 'bg-error/10 text-error' },
} as const satisfies Record<AvailabilityStatus, { label: string; style: string }>;

export default function CatalogListItem({ product }: CatalogListItemProps) {
  const { t } = useTranslation('catalog');
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useSession();
  const { addToCart, isPending: isAdding } = useAddToCart();
  const stockStatus = availability[product.availabilityStatus];

  async function handleAddToCart() {
    if (isLoading || isAdding) {
      return;
    }

    if (!isAuthenticated) {
      void navigate({ to: '/login' });
      return;
    }

    try {
      await addToCart({ productId: product.id, quantity: 1 });
    } catch {
      // Keep current state when adding fails.
    }
  }

  return (
    <li
      className="relative isolate flex min-h-40 min-w-0 gap-3 rounded-xl border border-border/40 bg-surface
        bg-linear-to-b from-surface-raised/40 to-surface shadow-lg shadow-black/25 transition-colors duration-150
        hover:border-border motion-safe:transition motion-safe:hover:scale-101"
    >
      <div
        className="relative shrink-0 basis-1/3 overflow-hidden rounded-l-xl bg-radial from-surface-raised
          via-surface-raised/60 to-surface"
      >
        <img alt="" className="absolute inset-0 h-full w-full object-contain" src={product.thumbnail} />

        {product.discountPercentage > 0 && (
          <span
            className="absolute top-2 left-2 rounded-full border border-accent/25 bg-selected/90 px-2 py-1 text-xs
              font-medium text-accent"
          >
            {t('discount', { percentage: product.discountPercentage })}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col py-3 pr-3">
        <div className="flex items-start justify-between gap-2 text-xs font-medium">
          <p className="min-w-0 py-1 wrap-anywhere text-text-muted">{product.category.name}</p>

          {product.rating !== undefined && (
            <span className="inline-flex shrink-0 items-center gap-1 py-1 text-text-muted tabular-nums">
              <StarIcon aria-hidden="true" className="size-3.5 fill-current text-warning" />

              <span className="sr-only">{t('rating', { rating: product.rating })}</span>

              <span aria-hidden="true">{product.rating}</span>
            </span>
          )}
        </div>

        <h2 className="mt-1 text-base leading-tight font-semibold wrap-anywhere">
          <Link
            className="before:absolute before:inset-0 before:z-10 before:rounded-xl focus-visible:outline-hidden
              focus-visible:before:outline-2 focus-visible:before:outline-offset-2 focus-visible:before:outline-focus"
            params={{ id: product.id }}
            to="/products/$id"
          >
            {product.title}
          </Link>
        </h2>

        <p className="mt-auto pt-1 text-xl font-bold text-text-emphasis tabular-nums">
          {formatCurrency(product.price)}
        </p>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs font-medium">
          <span className={cn('shrink-0 rounded-full px-2 py-1', stockStatus.style)}>{t(stockStatus.label)}</span>

          <button
            aria-label={t('addToCart')}
            className="relative z-20 ml-auto grid h-8 w-11 shrink-0 place-items-center rounded-xl border border-accent/50
              bg-linear-to-br from-accent/40 to-selected text-white enabled:hover:border-accent
              enabled:hover:from-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus
              disabled:border-border disabled:bg-surface-raised disabled:bg-none disabled:text-text-muted"
            disabled={product.availabilityStatus === 'Out of Stock' || isAdding}
            onClick={() => void handleAddToCart()}
            type="button"
          >
            <ShoppingCartIcon aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </li>
  );
}
