import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { Product } from '@/types/catalog';
import { cn } from '@/utils/cn';

export default function ProductCard({ product }: { product: Product }) {
  const { t } = useTranslation();
  const hasDiscount = product.discountPercentage > 0;
  const currentPrice = product.price * (1 - product.discountPercentage / 100);

  return (
    <Link
      className="group min-w-0 overflow-hidden rounded-xl border border-[#3B344B] bg-[#191623] transition-colors hover:border-[#81728F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CFABFF]"
      to="/products/$id"
      params={{ id: product.id }}
    >
      <div className="relative grid aspect-[4/3] place-items-center bg-[#242031] p-4">
        <img
          className="size-full object-contain transition-transform group-hover:scale-[1.03] motion-safe:duration-200"
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
        />
        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-[#F291C3] px-2.5 py-1 text-xs font-bold text-[#211122]">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
        {product.stock <= 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-[#3B344B] px-2.5 py-1 text-xs font-semibold text-[#F6F2FA]">
            {t('catalog.outOfStock')}
          </span>
        )}
      </div>
      <div className="space-y-2.5 p-4">
        <div className="flex items-center justify-between gap-3 text-xs text-[#BEB4CB]">
          <span className="truncate">{product.category.name}</span>
          {product.rating !== undefined && (
            <span className="shrink-0 text-[#FFD18A]">★ {product.rating.toFixed(1)}</span>
          )}
        </div>
        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#F6F2FA]">{product.title}</h3>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-base font-bold tabular-nums text-[#F6F2FA]">{formatPrice(currentPrice)}</span>
          {hasDiscount && (
            <span className="text-xs tabular-nums text-[#BEB4CB] line-through">{formatPrice(product.price)}</span>
          )}
        </div>
        <p className={cn('flex items-center gap-2 text-xs', product.stock > 0 ? 'text-[#83E1B8]' : 'text-[#FF9EA7]')}>
          <span className="size-1.5 rounded-full bg-current" />
          {product.stock > 0 ? t('catalog.stockCount', { count: product.stock }) : t('catalog.unavailable')}
        </p>
      </div>
    </Link>
  );
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}
