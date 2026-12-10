import { useNavigate } from '@tanstack/react-router';
import {
  Check as CheckIcon,
  CircleAlert as CircleAlertIcon,
  ShoppingCart as ShoppingCartIcon,
  Star as StarIcon,
} from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, QuantitySelector, Skeleton } from '@/components';
import { useAddToCart } from '@/hooks/useAddToCart';
import { useSession } from '@/hooks/useSession';
import { ApiError } from '@/services/api';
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

export default function ProductInfo({ isLoading, product }: ProductInfoProps) {
  const { t } = useTranslation('product');
  const navigate = useNavigate();
  const titleId = useId();
  const { isAuthenticated, isLoading: isSessionLoading } = useSession();
  const { addToCart, isPending: isAdding } = useAddToCart();
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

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

  function handleQuantityChange(nextQuantity: number) {
    setQuantity(nextQuantity);
    setFeedback(null);
  }

  async function handleAddToCart() {
    if (isSessionLoading || isAdding || !product) {
      return;
    }

    if (!isAuthenticated) {
      void navigate({ to: '/login' });
      return;
    }

    setFeedback(null);

    try {
      await addToCart({ productId: product.id, quantity });
      setFeedback({ type: 'success', message: t('cartFeedback.added') });
    } catch (error) {
      if (error instanceof ApiError && error.code === 'INSUFFICIENT_STOCK') {
        const available = error.items?.[0]?.available ?? product.stock;
        setFeedback({ type: 'error', message: t('cartFeedback.errors.insufficientStock', { available }) });
        return;
      }

      if (error instanceof ApiError && error.code === 'PRODUCT_NOT_FOUND') {
        setFeedback({ type: 'error', message: t('cartFeedback.errors.unavailable') });
        return;
      }

      setFeedback({ type: 'error', message: t('cartFeedback.errors.generic') });
    }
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
        <QuantitySelector
          disabled={isOutOfStock || isAdding}
          max={product.stock}
          onChange={handleQuantityChange}
          value={quantity}
        />

        <Button disabled={isOutOfStock} isLoading={isAdding} onClick={() => void handleAddToCart()} variant="primary">
          {!isAdding && <ShoppingCartIcon aria-hidden="true" className="size-4 shrink-0" />}

          {t('addToCart')}
        </Button>
      </div>

      {feedback && (
        <div
          className={cn(
            'flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm',
            feedback.type === 'success'
              ? 'border-success/30 bg-success/10 text-success'
              : 'border-error/30 bg-error/10 text-error',
          )}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.type === 'success' ? (
            <CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          ) : (
            <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          )}

          <p>{feedback.message}</p>
        </div>
      )}
    </section>
  );
}
