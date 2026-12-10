import { useTranslation } from 'react-i18next';

import { cardClasses } from '@/styles/card';
import { cn } from '@/utils/cn';

type DescriptionProps = {
  description?: string;
};

export default function Description({ description }: DescriptionProps) {
  const { t } = useTranslation('product');

  if (!description?.trim()) {
    return null;
  }

  return (
    <section className={cn(cardClasses, 'p-5 sm:p-6 lg:only:col-span-2')}>
      <h2 className="text-lg font-semibold text-text">{t('description.title')}</h2>

      <p className="mt-3 text-sm leading-relaxed whitespace-pre-line wrap-anywhere text-text-muted sm:text-base">
        {description}
      </p>
    </section>
  );
}
