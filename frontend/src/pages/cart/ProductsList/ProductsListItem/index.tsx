import { Trash2 as TrashIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { CartItemInfo, QuantitySelector } from '@/components';
import { cardClasses } from '@/styles/card';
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
        cardClasses,
        'flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between',
        isUnavailable && 'border-error/40',
        hasInsufficientStock && 'border-warning/40',
      )}
    >
      <CartItemInfo item={item}>
        {hasProductDetails && (
          <span className="font-bold text-text-emphasis tabular-nums">
            {t('subtotal', { price: formatCurrency(item.price * item.quantity) })}
          </span>
        )}
      </CartItemInfo>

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
