import { useNavigate } from '@tanstack/react-router';
import {
  CircleAlert as CircleAlertIcon,
  CircleCheck as CircleCheckIcon,
  ShoppingCart as ShoppingCartIcon,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { StateCard } from '@/components';
import { useCart } from '@/hooks/useCart';
import { useCreateOrder } from '@/hooks/useCreateOrder';
import { ApiError } from '@/services/api';

import CheckoutOrderSummary from './CheckoutOrderSummary';
import ProductsList from './ProductsList';

export default function CheckoutPage() {
  const { t } = useTranslation('checkout');
  const navigate = useNavigate();
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const { items, totalQuantity, total, hasIssues, isLoading, isError, refetch } = useCart();
  const { createOrder, data: createdOrder, error: submitError, isPending: isSubmitting } = useCreateOrder();

  const errorMessage = submitError
    ? submitError instanceof ApiError && submitError.status === 409
      ? t('errors.notCompleted')
      : t('errors.generic')
    : undefined;

  async function handleConfirm() {
    try {
      await createOrder(idempotencyKey);
    } catch {
      // Handled via mutation error state.
    }
  }

  return (
    <main className="relative flex-1">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{t('title')}</h1>

        {createdOrder ? (
          <StateCard
            action={{ label: t('states.success.viewOrders'), onClick: () => void navigate({ to: '/orders' }) }}
            className="mt-6"
            description={t('states.success.description', { orderNumber: createdOrder.orderNumber })}
            icon={<CircleCheckIcon aria-hidden="true" className="size-6" />}
            title={t('states.success.title')}
            variant="success"
          />
        ) : isError ? (
          <StateCard
            action={{ label: t('states.error.retry'), onClick: () => void refetch() }}
            className="mt-6"
            description={t('states.error.description')}
            icon={<CircleAlertIcon aria-hidden="true" className="size-6" />}
            title={t('states.error.title')}
            variant="error"
          />
        ) : !isLoading && items.length === 0 ? (
          <StateCard
            action={{ label: t('states.empty.backToCatalog'), onClick: () => void navigate({ to: '/' }) }}
            className="mt-6"
            description={t('states.empty.description')}
            icon={<ShoppingCartIcon aria-hidden="true" className="size-6" />}
            title={t('states.empty.title')}
          />
        ) : (
          <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-10 lg:gap-8">
            <ProductsList className="lg:col-span-7" isLoading={isLoading} items={items} />

            <CheckoutOrderSummary
              className="lg:col-span-3"
              errorMessage={errorMessage}
              hasIssues={hasIssues}
              isLoading={isLoading}
              isSubmitting={isSubmitting}
              onConfirm={() => void handleConfirm()}
              total={total}
              totalQuantity={totalQuantity}
            />
          </div>
        )}
      </div>
    </main>
  );
}
