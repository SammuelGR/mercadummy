import { CircleAlert as CircleAlertIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button, Skeleton } from '@/components';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/formatters/currency';

type OrderSummaryProps = {
  className?: string;
  hasIssues: boolean;
  isLoading?: boolean;
  isUpdating?: boolean;
  total: number;
  totalQuantity: number;
};

export default function OrderSummary({
  className,
  hasIssues,
  isLoading = false,
  isUpdating = false,
  total,
  totalQuantity,
}: OrderSummaryProps) {
  const { t } = useTranslation('cart');

  if (isLoading) {
    return (
      <aside aria-busy="true" className={cn('lg:sticky lg:top-24', className)}>
        <Skeleton className="min-h-54 rounded-xl border border-border/40" />
      </aside>
    );
  }

  return (
    <aside
      className={cn(
        `rounded-xl border border-border/40 bg-surface bg-linear-to-b from-surface-raised/40 to-surface p-5
        shadow-lg shadow-black/25 lg:sticky lg:top-24`,
        className,
      )}
    >
      <h2 className="text-lg font-bold text-text">{t('summary.title')}</h2>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between text-text-muted">
          <dt>{t('summary.items')}</dt>

          <dd className="font-medium text-text tabular-nums">{totalQuantity}</dd>
        </div>

        <div className="flex items-baseline justify-between border-t border-border/50 pt-3">
          <dt className="text-base font-bold text-text">{t('summary.total')}</dt>

          <dd className="text-xl font-bold text-text-emphasis tabular-nums">{formatCurrency(total)}</dd>
        </div>
      </dl>

      {hasIssues && (
        <div
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning/10 px-3.5 py-2.5
            text-xs leading-relaxed text-warning"
          role="alert"
        >
          <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />

          <p>{t('summary.blockedByIssues')}</p>
        </div>
      )}

      <Button className="mt-5 w-full" disabled={hasIssues || totalQuantity === 0 || isUpdating} variant="primary">
        {t('summary.checkout')}
      </Button>
    </aside>
  );
}
