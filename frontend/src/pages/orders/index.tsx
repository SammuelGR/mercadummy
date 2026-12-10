import { useNavigate } from '@tanstack/react-router';
import { CircleAlert as CircleAlertIcon, ClipboardList as ClipboardListIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { StateCard } from '@/components';
import { useOrders } from '@/hooks/useOrders';

import OrdersList from './OrdersList';

export default function OrdersPage() {
  const { t } = useTranslation('orders');
  const navigate = useNavigate();
  const { orders, isLoading, isError, refetch } = useOrders();

  return (
    <main className="relative flex-1">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{t('title')}</h1>

        {isError ? (
          <StateCard
            action={{ label: t('states.error.retry'), onClick: () => void refetch() }}
            className="mt-6"
            description={t('states.error.description')}
            icon={<CircleAlertIcon aria-hidden="true" className="size-6" />}
            title={t('states.error.title')}
            variant="error"
          />
        ) : !isLoading && orders.length === 0 ? (
          <StateCard
            action={{ label: t('states.empty.backToCatalog'), onClick: () => void navigate({ to: '/' }) }}
            className="mt-6"
            description={t('states.empty.description')}
            icon={<ClipboardListIcon aria-hidden="true" className="size-6" />}
            title={t('states.empty.title')}
          />
        ) : (
          <OrdersList className="mt-6" isLoading={isLoading} orders={orders} />
        )}
      </div>
    </main>
  );
}
