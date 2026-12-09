import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import Skeleton from '@/components/Skeleton';
import { cardClasses } from '@/styles/card';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/formatters/currency';

type OrderSummaryProps = {
  children?: ReactNode;
  className?: string;
  isLoading?: boolean;
  total: number;
  totalQuantity: number;
};

export default function OrderSummary({
  children,
  className,
  isLoading = false,
  total,
  totalQuantity,
}: OrderSummaryProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <aside aria-busy="true" className={cn('lg:sticky lg:top-24', className)}>
        <Skeleton className="min-h-54 rounded-xl border border-border/40" />
      </aside>
    );
  }

  return (
    <aside className={cn(cardClasses, 'p-5 lg:sticky lg:top-24', className)}>
      <h2 className="text-lg font-bold text-text">{t('orderSummary.title')}</h2>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between text-text-muted">
          <dt>{t('orderSummary.items')}</dt>

          <dd className="font-medium text-text tabular-nums">{totalQuantity}</dd>
        </div>

        <div className="flex items-baseline justify-between border-t border-border/50 pt-3">
          <dt className="text-base font-bold text-text">{t('orderSummary.total')}</dt>

          <dd className="text-xl font-bold text-text-emphasis tabular-nums">{formatCurrency(total)}</dd>
        </div>
      </dl>

      {children}
    </aside>
  );
}
