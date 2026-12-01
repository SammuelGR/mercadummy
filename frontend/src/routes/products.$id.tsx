import { createFileRoute } from '@tanstack/react-router';
import ProductDetailsRoute from '@/pages/product-details/route';

export const Route = createFileRoute('/products/$id')({
  component: ProductDetailsRoute,
});
