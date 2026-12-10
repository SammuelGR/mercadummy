import { CircleAlert as CircleAlertIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { LinkButton, OrderSummary } from '@/components';

type CartOrderSummaryProps = {
  className?: string;
  hasIssues: boolean;
  isLoading?: boolean;
  isUpdating?: boolean;
  total: number;
  totalQuantity: number;
};

export default function CartOrderSummary({
  className,
  hasIssues,
  isLoading = false,
  isUpdating = false,
  total,
  totalQuantity,
}: CartOrderSummaryProps) {
  const { t } = useTranslation('cart');

  return (
    <OrderSummary className={className} isLoading={isLoading} total={total} totalQuantity={totalQuantity}>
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

      <LinkButton className="mt-5 w-full" disabled={hasIssues || totalQuantity === 0 || isUpdating} to="/checkout">
        {t('summary.checkout')}
      </LinkButton>
    </OrderSummary>
  );
}
