import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft as ArrowLeftIcon, CircleAlert as CircleAlertIcon, PackageX as PackageXIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { StateCard } from '@/components';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useProduct } from '@/hooks/useProduct';

import Description from './Description';
import Specifications from './Specifications';
import Summary from './Summary';

type ProductDetailsPageProps = {
  productId: string;
};

export default function ProductDetailsPage({ productId }: ProductDetailsPageProps) {
  const { t } = useTranslation('product');
  const navigate = useNavigate();
  const { product, isLoading, isError, isNotFound, refetch } = useProduct(productId);
  const hasAdditionalDetails = Boolean(product?.description.trim() || product?.specifications.length);

  usePageTitle(product?.title);

  return (
    <main className="relative flex-1">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <nav aria-label={t('navigation')}>
          <Link
            className="group inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.25em] text-accent
              uppercase transition-colors duration-150 hover:text-accent/80 focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-focus"
            to="/"
          >
            <ArrowLeftIcon
              aria-hidden="true"
              className="size-3.5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5"
            />

            <span>{t('backToCatalog')}</span>

            <span aria-hidden="true" className="h-px w-8 bg-linear-to-l from-transparent to-accent/40" />
          </Link>
        </nav>

        <div className="mt-6">
          {isNotFound ? (
            <StateCard
              action={{ label: t('states.notFound.backToCatalog'), onClick: () => void navigate({ to: '/' }) }}
              description={t('states.notFound.description')}
              icon={<PackageXIcon aria-hidden="true" className="size-6" />}
              title={t('states.notFound.title')}
            />
          ) : isError ? (
            <StateCard
              action={{ label: t('states.error.retry'), onClick: () => void refetch() }}
              description={t('states.error.description')}
              icon={<CircleAlertIcon aria-hidden="true" className="size-6" />}
              title={t('states.error.title')}
              variant="error"
            />
          ) : (
            <div className="space-y-6">
              <Summary isLoading={isLoading} product={product} />

              {hasAdditionalDetails && (
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                  <Description description={product?.description} />

                  <Specifications specifications={product?.specifications} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
