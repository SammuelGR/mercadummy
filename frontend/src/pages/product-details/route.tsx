import { useParams } from '@tanstack/react-router';
import ProductDetailsPage from './index';

export default function ProductDetailsRoute() {
  const { id } = useParams({ from: '/products/$id' });
  return <ProductDetailsPage productId={id} />;
}
