import { useTranslation } from 'react-i18next';

import { cardClasses } from '@/styles/card';
import type { ProductSpecification } from '@/types/product';
import { cn } from '@/utils/cn';

type SpecificationsProps = {
  specifications?: readonly ProductSpecification[];
};

export default function Specifications({ specifications }: SpecificationsProps) {
  const { t } = useTranslation('product');

  if (!specifications?.length) {
    return null;
  }

  return (
    <section className={cn(cardClasses, 'p-5 sm:p-6')}>
      <h2 className="text-lg font-semibold text-text">{t('specifications.title')}</h2>

      <dl className="mt-4 divide-y divide-border/40">
        {specifications.map((specification) => (
          <div
            key={specification.label}
            className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline
              sm:justify-between sm:gap-4"
          >
            <dt className="text-sm font-medium text-text-muted">{specification.label}</dt>

            <dd className="text-sm wrap-anywhere text-text sm:text-right">{specification.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
