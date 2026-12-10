import { createFileRoute } from '@tanstack/react-router';

import CheckoutPage from '@/pages/checkout';

export const Route = createFileRoute('/_private/checkout/')({
  component: CheckoutPage,
});
