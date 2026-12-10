import { Link } from '@tanstack/react-router';
import { PackageX as PackageXIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { CartItem } from '@/types/cart';
import { formatCurrency } from '@/utils/formatters/currency';

type CartItemInfoProps = {
  children?: ReactNode;
  item: CartItem;
};

export default function CartItemInfo({ children, item }: CartItemInfoProps) {
  const { t } = useTranslation();

  const hasProductDetails = 'title' in item;
  const isUnavailable = item.issue === 'PRODUCT_UNAVAILABLE';
  const hasInsufficientStock = item.issue === 'INSUFFICIENT_STOCK';

  return (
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
          <p className="text-base leading-snug font-semibold text-text-muted">{t('cartItem.unavailableTitle')}</p>
        )}

        {hasProductDetails && (
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-sm">
            <span className="text-text-muted tabular-nums">
              {t('cartItem.unitPrice', { price: formatCurrency(item.price) })}
            </span>

            {children}
          </div>
        )}

        {isUnavailable && <p className="text-xs font-medium text-error">{t('cartItem.issues.unavailable')}</p>}

        {hasInsufficientStock && hasProductDetails && (
          <p className="text-xs font-medium text-warning">
            {t('cartItem.issues.insufficientStock', { available: item.stock })}
          </p>
        )}
      </div>
    </div>
  );
}
