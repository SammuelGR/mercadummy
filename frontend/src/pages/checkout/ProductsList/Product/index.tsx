import { useTranslation } from 'react-i18next';

import { CartItemInfo } from '@/components';
import { cardClasses } from '@/styles/card';
import type { CartItem } from '@/types/cart';
import { cn } from '@/utils/cn';

type ProductProps = {
  item: CartItem;
};

export default function Product({ item }: ProductProps) {
  const { t } = useTranslation('checkout');

  const isUnavailable = item.issue === 'PRODUCT_UNAVAILABLE';
  const hasInsufficientStock = item.issue === 'INSUFFICIENT_STOCK';

  return (
    <li
      className={cn(
        cardClasses,
        'flex items-center justify-between gap-4 p-4',
        isUnavailable && 'border-error/40',
        hasInsufficientStock && 'border-warning/40',
      )}
    >
      <CartItemInfo item={item} />

      <p className="shrink-0 text-sm font-medium text-text tabular-nums">
        {t('quantity', { quantity: item.quantity })}
      </p>
    </li>
  );
}
