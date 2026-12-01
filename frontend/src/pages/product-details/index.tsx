import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import SiteHeader from '@/components/site-header';
import { fetchProductDetails } from '@/services/catalog';
import type { ProductDetails } from '@/types/catalog';

export default function ProductDetailsPage({ productId }: { productId: string }) {
  const { t } = useTranslation();
  const productQuery = useQuery({
    queryKey: ['catalog', 'product', productId],
    queryFn: ({ signal }) => fetchProductDetails(productId, signal),
  });
  const [selectedImage, setSelectedImage] = useState<string | undefined>();
  const product = productQuery.data;

  return (
    <div className="min-h-screen bg-[#100E17] text-[#F6F2FA]">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Link
          className="mb-7 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#F291C3] hover:text-[#FFACD5]"
          to="/"
        >
          <span aria-hidden="true">←</span>
          {t('product.backToCatalog')}
        </Link>

        {productQuery.isPending && <ProductDetailsSkeleton />}
        {productQuery.isError && (
          <ProductDetailsError
            isNotFound={productQuery.error.message === 'product-not-found'}
            onRetry={() => void productQuery.refetch()}
          />
        )}
        {product && (
          <ProductDetailsContent product={product} selectedImage={selectedImage} onSelectImage={setSelectedImage} />
        )}
      </main>
    </div>
  );
}

function ProductDetailsContent({
  product,
  selectedImage,
  onSelectImage,
}: {
  product: ProductDetails;
  selectedImage: string | undefined;
  onSelectImage: (image: string) => void;
}) {
  const { t } = useTranslation();
  const primaryImage = selectedImage ?? product.images[0] ?? product.thumbnail;
  const discountedPrice = product.price * (1 - product.discountPercentage / 100);

  return (
    <>
      <p className="mb-5 text-xs font-medium text-[#BEB4CB]">
        <Link className="hover:text-[#F291C3]" to="/">
          {t('product.home')}
        </Link>
        <span className="mx-2">/</span>
        {product.category.name}
      </p>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <section aria-label={t('product.imageGallery')}>
          <div className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl border border-[#3B344B] bg-[#242031] p-6 sm:p-10">
            <img className="size-full object-contain" src={primaryImage} alt={product.title} />
            {product.discountPercentage > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-[#F291C3] px-3 py-1.5 text-xs font-bold text-[#211122]">
                -{Math.round(product.discountPercentage)}%
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {product.images.map((image, index) => (
                <button
                  className={`size-16 shrink-0 overflow-hidden rounded-lg border bg-[#242031] p-2 ${primaryImage === image ? 'border-[#F291C3]' : 'border-[#3B344B]'}`}
                  key={`${image}-${index}`}
                  type="button"
                  aria-label={t('product.showImage', { number: index + 1 })}
                  aria-pressed={primaryImage === image}
                  onClick={() => onSelectImage(image)}
                >
                  <img className="size-full object-contain" src={image} alt="" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="py-1">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F291C3]">{product.category.name}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{product.title}</h1>
          {product.rating !== undefined && (
            <p className="mt-4 text-sm text-[#FFD18A]">
              ★ {product.rating.toFixed(1)} <span className="ml-1 text-[#BEB4CB]">{t('product.rating')}</span>
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-bold tabular-nums">{formatPrice(discountedPrice)}</span>
            {product.discountPercentage > 0 && (
              <>
                <span className="text-sm text-[#BEB4CB] line-through">{formatPrice(product.price)}</span>
                <span className="rounded-full bg-[#35203E] px-2.5 py-1 text-xs font-semibold text-[#FFACD5]">
                  {t('product.discount', { amount: Math.round(product.discountPercentage) })}
                </span>
              </>
            )}
          </div>
          <p className={`mt-4 text-sm font-medium ${product.stock > 0 ? 'text-[#83E1B8]' : 'text-[#FF9EA7]'}`}>
            {product.stock > 0 ? t('product.inStock', { count: product.stock }) : t('catalog.unavailable')}
          </p>
          <p className="mt-6 whitespace-pre-line text-sm leading-7 text-[#BEB4CB]">{product.description}</p>
        </section>
      </div>

      {product.specifications.length > 0 && (
        <section className="mt-12 border-t border-[#3B344B] pt-8">
          <h2 className="text-xl font-bold">{t('product.specifications')}</h2>
          <dl className="mt-4 grid gap-x-12 sm:grid-cols-2">
            {product.specifications.map((specification) => (
              <div
                className="flex justify-between gap-5 border-b border-[#3B344B] py-3 text-sm"
                key={specification.label}
              >
                <dt className="text-[#BEB4CB]">{specification.label}</dt>
                <dd className="text-right font-medium">{specification.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </>
  );
}

function ProductDetailsSkeleton() {
  return (
    <div className="grid animate-pulse gap-8 lg:grid-cols-2">
      <div className="aspect-square rounded-2xl bg-[#242031]" />
      <div className="space-y-5 py-4">
        <div className="h-3 w-1/4 rounded bg-[#242031]" />
        <div className="h-10 w-4/5 rounded bg-[#242031]" />
        <div className="h-6 w-1/3 rounded bg-[#242031]" />
        <div className="h-20 w-full rounded bg-[#242031]" />
      </div>
    </div>
  );
}

function ProductDetailsError({ isNotFound, onRetry }: { isNotFound: boolean; onRetry: () => void }) {
  const { t } = useTranslation();

  return (
    <section className="rounded-2xl border border-[#3B344B] bg-[#191623] px-6 py-14 text-center">
      <h1 className="text-2xl font-bold">{t(isNotFound ? 'product.notFoundTitle' : 'product.loadErrorTitle')}</h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#BEB4CB]">
        {t(isNotFound ? 'product.notFoundMessage' : 'product.loadErrorMessage')}
      </p>
      {isNotFound ? (
        <Link
          className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-[#F291C3] px-4 text-sm font-bold text-[#211122]"
          to="/"
        >
          {t('product.backToCatalog')}
        </Link>
      ) : (
        <button
          className="mt-5 min-h-10 rounded-lg bg-[#F291C3] px-4 text-sm font-bold text-[#211122]"
          type="button"
          onClick={onRetry}
        >
          {t('common.tryAgain')}
        </button>
      )}
    </section>
  );
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}
