import { CircleAlert as CircleAlertIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button, LinkButton, OrderSummary } from '@/components';

type CheckoutOrderSummaryProps = {
  className?: string;
  errorMessage?: string;
  hasIssues: boolean;
  isLoading?: boolean;
  isSubmitting?: boolean;
  onConfirm: () => void;
  total: number;
  totalQuantity: number;
};

export default function CheckoutOrderSummary({
  className,
  errorMessage,
  hasIssues,
  isLoading = false,
  isSubmitting = false,
  onConfirm,
  total,
  totalQuantity,
}: CheckoutOrderSummaryProps) {
  const { t } = useTranslation('checkout');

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

      {errorMessage && (
        <div
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-error/30 bg-error/10 px-3.5 py-2.5 text-xs
            leading-relaxed text-error"
          role="alert"
        >
          <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />

          <p>{errorMessage}</p>
        </div>
      )}

      <Button
        className="mt-5 w-full"
        disabled={hasIssues || totalQuantity === 0}
        isLoading={isSubmitting}
        loadingText={t('summary.confirming')}
        onClick={onConfirm}
      >
        {t('summary.confirm')}
      </Button>

      <LinkButton className="mt-3 w-full" disabled={isSubmitting} to="/cart" variant="secondary">
        {t('summary.backToCart')}
      </LinkButton>
    </OrderSummary>
  );
}
