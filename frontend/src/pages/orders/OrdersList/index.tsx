import { Skeleton } from '@/components';
import type { Order } from '@/types/order';
import { cn } from '@/utils/cn';

import OrderListItem from './OrderListItem';

type OrdersListProps = {
  className?: string;
  isLoading?: boolean;
  orders: readonly Order[];
};

export default function OrdersList({ className, isLoading = false, orders }: OrdersListProps) {
  return (
    <ul aria-busy={isLoading} className={cn('space-y-3', className)}>
      {isLoading
        ? Array.from({ length: 3 }, (_, index) => (
            <li key={index}>
              <Skeleton className="min-h-20 rounded-xl border border-border/40" />
            </li>
          ))
        : orders.map((order, index) => <OrderListItem defaultExpanded={index === 0} key={order.id} order={order} />)}
    </ul>
  );
}
