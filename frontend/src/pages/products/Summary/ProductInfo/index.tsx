import { Minus as MinusIcon, Plus as PlusIcon, ShoppingCart as ShoppingCartIcon, Star as StarIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Skeleton } from '@/components';
import type { AvailabilityStatus, ProductDetail } from '@/types/product';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/formatters/currency';

type ProductInfoProps = {
  isLoading: boolean;
  product?: ProductDetail;
};

const availability = {
  'In Stock': { label: 'availability.inStock', style: 'bg-success/10 text-success' },
  'Low Stock': { label: 'availability.lowStock', style: 'bg-warning/10 text-warning' },
  'Out of Stock': { label: 'availability.outOfStock', style: 'bg-error/10 text-error' },
} as const satisfies Record<AvailabilityStatus, { label: string; style: string }>;

function clampQuantity(value: number, maxStock: number): number {
  if (!Number.isFinite(value) || maxStock < 1) {
    return 1;
  }

  return Math.min(maxStock, Math.max(1, Math.trunc(value)));
}

export default function ProductInfo({ isLoading, product }: ProductInfoProps) {
  const { t } = useTranslation('product');
  const titleId = useId();
  const [quantityInput, setQuantityInput] = useState('1');

  if (isLoading) {
    return (
      <div aria-busy="true" className="space-y-5">
        <div className="space-y-2.5">
          <Skeleton className="h-4 w-24" />

          <Skeleton className="h-8 w-4/5 sm:h-9" />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Skeleton className="h-9 w-28" />

          <Skeleton className="h-6 w-20 rounded-full" />

          <Skeleton className="h-5 w-14" />
        </div>

        <Skeleton className="h-7 w-40 rounded-full" />

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Skeleton className="h-10 w-32" />

          <Skeleton className="h-10 w-44" />
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  const isOutOfStock = product.availabilityStatus === 'Out of Stock' || product.stock <= 0;
  const stockStatus = availability[product.availabilityStatus];
  const maxStock = Math.max(1, product.stock);
  const parsedQuantity = Number(quantityInput);
  const currentQuantity =
    quantityInput.trim() !== '' && Number.isFinite(parsedQuantity) ? clampQuantity(parsedQuantity, maxStock) : 1;

  function handleDecreaseQuantity() {
    setQuantityInput(String(clampQuantity(currentQuantity - 1, maxStock)));
  }

  function handleIncreaseQuantity() {
    setQuantityInput(String(clampQuantity(currentQuantity + 1, maxStock)));
  }

  function handleQuantityBlur() {
    setQuantityInput(String(currentQuantity));
  }

  return (
    <section aria-labelledby={titleId} className="space-y-5">
      <header className="space-y-2">
        <p className="text-sm font-medium text-text-muted">{product.category.name}</p>

        <h1 className="text-2xl font-bold tracking-tight wrap-anywhere text-text sm:text-3xl" id={titleId}>
          {product.title}
        </h1>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <p className="text-2xl font-bold text-text-emphasis tabular-nums sm:text-3xl">
          {formatCurrency(product.price)}
        </p>

        {product.discountPercentage > 0 && (
          <span className="rounded-full border border-accent/25 bg-selected/90 px-2.5 py-1 text-xs font-medium text-accent">
            {t('discount', { percentage: product.discountPercentage })}
          </span>
        )}

        {product.rating !== undefined && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-text-muted tabular-nums">
            <StarIcon aria-hidden="true" className="size-4 fill-current text-warning" />

            <span className="sr-only">{t('rating', { rating: product.rating })}</span>

            <span aria-hidden="true">{product.rating}</span>
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
        <span className={cn('rounded-full px-2.5 py-1', stockStatus.style)}>{t(stockStatus.label)}</span>

        {!isOutOfStock && (
          <span className="text-sm text-text-muted tabular-nums">
            · {t('availableCount', { count: product.stock })}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <div className="inline-flex h-10 items-center rounded-lg border border-control-border/70 bg-surface-raised">
          <button
            aria-label={t('quantity.decrease')}
            className="grid h-full w-10 place-items-center rounded-l-lg text-text transition-colors duration-150
              enabled:hover:bg-surface enabled:hover:text-accent focus-visible:z-10 focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-focus disabled:text-text-muted/50"
            disabled={isOutOfStock || currentQuantity <= 1}
            onClick={handleDecreaseQuantity}
            type="button"
          >
            <MinusIcon aria-hidden="true" className="size-4" />
          </button>

          <input
            aria-label={t('quantity.label')}
            className="h-full w-14 [appearance:textfield] border-x border-border/50 bg-transparent text-center text-sm
              font-medium text-text tabular-nums focus-visible:z-10 focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-focus disabled:text-text-muted/50
              [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            disabled={isOutOfStock}
            inputMode="numeric"
            max={maxStock}
            min={1}
            onBlur={handleQuantityBlur}
            onChange={(event) => setQuantityInput(event.target.value)}
            type="number"
            value={quantityInput}
          />

          <button
            aria-label={t('quantity.increase')}
            className="grid h-full w-10 place-items-center rounded-r-lg text-text transition-colors duration-150
              enabled:hover:bg-surface enabled:hover:text-accent focus-visible:z-10 focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-focus disabled:text-text-muted/50"
            disabled={isOutOfStock || currentQuantity >= maxStock}
            onClick={handleIncreaseQuantity}
            type="button"
          >
            <PlusIcon aria-hidden="true" className="size-4" />
          </button>
        </div>

        <Button disabled={isOutOfStock} variant="primary">
          <ShoppingCartIcon aria-hidden="true" className="size-4 shrink-0" />

          {t('addToCart')}
        </Button>
      </div>
    </section>
  );
}
