import { Link } from '@tanstack/react-router';
import { PackageX as PackageXIcon, Trash2 as TrashIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { QuantitySelector } from '@/components';
import type { CartItem } from '@/types/cart';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/formatters/currency';

type ProductsListItemProps = {
  isUpdating?: boolean;
  item: CartItem;
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
};

export default function ProductsListItem({
  isUpdating = false,
  item,
  onQuantityChange,
  onRemove,
}: ProductsListItemProps) {
  const { t } = useTranslation('cart');

  const hasProductDetails = 'title' in item;
  const isUnavailable = item.issue === 'PRODUCT_UNAVAILABLE';
  const hasInsufficientStock = item.issue === 'INSUFFICIENT_STOCK';

  return (
    <li
      className={cn(
        `flex flex-col gap-4 rounded-xl border border-border/40 bg-surface bg-linear-to-b from-surface-raised/40
        to-surface p-4 shadow-lg shadow-black/25 sm:flex-row sm:items-center sm:justify-between`,
        isUnavailable && 'border-error/40',
        hasInsufficientStock && 'border-warning/40',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div
          className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg border border-border/40
            bg-radial from-surface-raised via-surface-raised/60 to-surface"
        >
          {hasProductDetails ? (
            <img alt="" className="h-full w-full object-contain" src={item.thumbnail} />
          ) : (
            <PackageXIcon aria-hidden="true" className="size-6 text-text-muted" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          {hasProductDetails ? (
            <Link
              className="block text-base leading-snug font-semibold wrap-anywhere text-text transition-colors
                duration-150 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-focus"
              params={{ id: item.productId }}
              to="/products/$id"
            >
              {item.title}
            </Link>
          ) : (
            <p className="text-base leading-snug font-semibold text-text-muted">{t('unavailableTitle')}</p>
          )}

          {hasProductDetails && (
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-sm">
              <span className="text-text-muted tabular-nums">
                {t('unitPrice', { price: formatCurrency(item.price) })}
              </span>

              <span className="font-bold text-text-emphasis tabular-nums">
                {t('subtotal', { price: formatCurrency(item.price * item.quantity) })}
              </span>
            </div>
          )}

          {isUnavailable && <p className="text-xs font-medium text-error">{t('issues.unavailable')}</p>}

          {hasInsufficientStock && hasProductDetails && (
            <p className="text-xs font-medium text-warning">
              {t('issues.insufficientStock', { available: item.stock })}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:shrink-0 sm:justify-end">
        <QuantitySelector
          disabled={isUnavailable || isUpdating}
          max={hasProductDetails ? item.stock : 1}
          onChange={(quantity) => onQuantityChange(item.productId, quantity)}
          value={item.quantity}
        />

        <button
          aria-label={t('remove')}
          className="grid size-10 shrink-0 place-items-center rounded-lg border border-control-border/70
            bg-surface-raised/80 text-text-muted transition-colors duration-150 enabled:hover:border-error/50
            enabled:hover:bg-error/10 enabled:hover:text-error focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-focus disabled:opacity-50"
          disabled={isUpdating}
          onClick={() => onRemove(item.productId)}
          type="button"
        >
          <TrashIcon aria-hidden="true" className="size-4" />
        </button>
      </div>
    </li>
  );
}
