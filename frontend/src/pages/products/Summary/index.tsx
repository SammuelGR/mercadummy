import type { ProductDetail } from '@/types/product';

import Gallery from './Gallery';
import ProductInfo from './ProductInfo';

type SummaryProps = {
  isLoading: boolean;
  product?: ProductDetail;
};

export default function Summary({ isLoading, product }: SummaryProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8">
      <Gallery images={product?.images} isLoading={isLoading} thumbnail={product?.thumbnail} title={product?.title} />

      <ProductInfo isLoading={isLoading} product={product} />
    </div>
  );
}
