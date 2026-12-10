import { ChevronDown as ChevronDownIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cardClasses } from '@/styles/card';
import type { Order } from '@/types/order';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/formatters/currency';
import { formatDateTime } from '@/utils/formatters/date';

import OrderDetails from './OrderDetails';

type OrderListItemProps = {
  defaultExpanded?: boolean;
  order: Order;
};

export default function OrderListItem({ defaultExpanded = false, order }: OrderListItemProps) {
  const { t } = useTranslation('orders');
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const detailsId = useId();

  return (
    <li className={cn(cardClasses, 'overflow-hidden')}>
      <button
        aria-controls={detailsId}
        aria-expanded={isExpanded}
        className={cn(
          `flex w-full flex-wrap items-center gap-x-4 gap-y-3 rounded-t-xl p-4 text-left transition-colors
          duration-150 hover:bg-surface-raised/40 focus-visible:outline-2 focus-visible:-outline-offset-2
          focus-visible:outline-focus`,
          !isExpanded && 'rounded-b-xl',
        )}
        onClick={() => setIsExpanded((current) => !current)}
        type="button"
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="text-base font-semibold text-text">{t('orderNumber', { orderNumber: order.orderNumber })}</p>

          <time className="block text-sm text-text-muted" dateTime={order.createdAt}>
            {formatDateTime(order.createdAt)}
          </time>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <span className="rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
            {t(`status.${order.status}`)}
          </span>

          <span className="text-sm text-text-muted tabular-nums">{t('items', { count: order.totalQuantity })}</span>

          <span className="text-base font-bold text-text tabular-nums">{formatCurrency(order.total)}</span>

          <ChevronDownIcon
            aria-hidden="true"
            className={cn(
              'size-5 shrink-0 text-text-muted motion-safe:transition-transform',
              isExpanded && 'rotate-180',
            )}
          />
        </div>
      </button>

      {isExpanded && <OrderDetails id={detailsId} items={order.items} />}
    </li>
  );
}
