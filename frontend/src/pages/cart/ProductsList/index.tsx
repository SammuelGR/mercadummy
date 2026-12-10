import { Skeleton } from '@/components';
import type { CartItem } from '@/types/cart';
import { cn } from '@/utils/cn';

import ProductsListItem from './ProductsListItem';

type ProductsListProps = {
  className?: string;
  isLoading?: boolean;
  isUpdating?: boolean;
  items: readonly CartItem[];
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
};

export default function ProductsList({
  className,
  isLoading = false,
  isUpdating = false,
  items,
  onQuantityChange,
  onRemove,
}: ProductsListProps) {
  return (
    <ul aria-busy={isLoading} className={cn('space-y-3', className)}>
      {isLoading
        ? Array.from({ length: 3 }, (_, index) => (
            <li key={index}>
              <Skeleton className="min-h-28 rounded-xl border border-border/40" />
            </li>
          ))
        : items.map((item) => (
            <ProductsListItem
              isUpdating={isUpdating}
              item={item}
              key={item.productId}
              onQuantityChange={onQuantityChange}
              onRemove={onRemove}
            />
          ))}
    </ul>
  );
}
