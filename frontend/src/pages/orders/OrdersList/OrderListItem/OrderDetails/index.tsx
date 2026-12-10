import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import type { OrderItem } from '@/types/order';
import { formatCurrency } from '@/utils/formatters/currency';

type OrderDetailsProps = {
  id: string;
  items: readonly OrderItem[];
};

export default function OrderDetails({ id, items }: OrderDetailsProps) {
  const { t } = useTranslation('orders');

  return (
    <ul className="space-y-3 border-t border-border/40 p-4" id={id}>
      {items.map((item) => (
        <li className="flex items-center gap-4" key={item.productId}>
          <div
            className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-border/40
              bg-radial from-surface-raised via-surface-raised/60 to-surface"
          >
            <img alt="" className="h-full w-full object-contain" src={item.thumbnail} />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <Link
              className="block text-base leading-snug font-semibold wrap-anywhere text-text transition-colors
                duration-150 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-focus"
              params={{ id: item.productId }}
              to="/products/$id"
            >
              {item.title}
            </Link>

            <p className="text-sm text-text-muted tabular-nums">
              {t('unitPrice', { price: formatCurrency(item.price) })}
            </p>
          </div>

          <p className="shrink-0 text-sm font-medium text-text tabular-nums">
            {t('quantity', { quantity: item.quantity })}
          </p>
        </li>
      ))}
    </ul>
  );
}
