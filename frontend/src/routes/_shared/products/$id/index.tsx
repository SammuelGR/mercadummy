import { createFileRoute } from '@tanstack/react-router';

import ProductDetailsPage from '@/pages/products';

export const Route = createFileRoute('/_shared/products/$id/')({
  component: function ProductDetailsRoute() {
    const { id } = Route.useParams();

    return <ProductDetailsPage key={id} productId={id} />;
  },
});
