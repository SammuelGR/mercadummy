import { useTranslation } from 'react-i18next';

type DescriptionProps = {
  description?: string;
};

export default function Description({ description }: DescriptionProps) {
  const { t } = useTranslation('product');

  if (!description?.trim()) {
    return null;
  }

  return (
    <section
      className="rounded-xl border border-border/40 bg-surface bg-linear-to-b from-surface-raised/40 to-surface p-5
        shadow-lg shadow-black/25 sm:p-6 lg:only:col-span-2"
    >
      <h2 className="text-lg font-semibold text-text">{t('description.title')}</h2>

      <p className="mt-3 text-sm leading-relaxed whitespace-pre-line wrap-anywhere text-text-muted sm:text-base">
        {description}
      </p>
    </section>
  );
}
