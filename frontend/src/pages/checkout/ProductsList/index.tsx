import { Skeleton } from '@/components';
import type { CartItem } from '@/types/cart';
import { cn } from '@/utils/cn';

import Product from './Product';

type ProductsListProps = {
  className?: string;
  isLoading?: boolean;
  items: readonly CartItem[];
};

export default function ProductsList({ className, isLoading = false, items }: ProductsListProps) {
  return (
    <ul aria-busy={isLoading} className={cn('space-y-3', className)}>
      {isLoading
        ? Array.from({ length: 3 }, (_, index) => (
            <li key={index}>
              <Skeleton className="min-h-28 rounded-xl border border-border/40" />
            </li>
          ))
        : items.map((item) => <Product item={item} key={item.productId} />)}
    </ul>
  );
}
