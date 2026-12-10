import { useNavigate } from '@tanstack/react-router';
import { CircleAlert as CircleAlertIcon, ShoppingCart as ShoppingCartIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { StateCard } from '@/components';
import { useCart } from '@/hooks/useCart';
import { useRemoveFromCart } from '@/hooks/useRemoveFromCart';
import { useUpdateCartItemQuantity } from '@/hooks/useUpdateCartItemQuantity';

import CartOrderSummary from './CartOrderSummary';
import ProductsList from './ProductsList';

export default function CartPage() {
  const { t } = useTranslation('cart');
  const navigate = useNavigate();
  const { items, totalQuantity, total, hasIssues, isLoading, isError, refetch } = useCart();
  const { removeFromCart, isPending: isRemoving } = useRemoveFromCart();
  const { updateQuantity, isPending: isUpdatingQuantity } = useUpdateCartItemQuantity();

  const isUpdating = isRemoving || isUpdatingQuantity;

  async function handleQuantityChange(productId: string, quantity: number) {
    try {
      await updateQuantity({ productId, quantity });
    } catch {
      // Keep current state when quantity update fails.
    }
  }

  async function handleRemove(productId: string) {
    try {
      await removeFromCart(productId);
    } catch {
      // Keep current state when removal fails.
    }
  }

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
            <ProductsList
              className="lg:col-span-7"
              isLoading={isLoading}
              isUpdating={isUpdating}
              items={items}
              onQuantityChange={(productId, quantity) => void handleQuantityChange(productId, quantity)}
              onRemove={(productId) => void handleRemove(productId)}
            />

            <CartOrderSummary
              className="lg:col-span-3"
              hasIssues={hasIssues}
              isLoading={isLoading}
              isUpdating={isUpdating}
              total={total}
              totalQuantity={totalQuantity}
            />
          </div>
        )}
      </div>
    </main>
  );
}
