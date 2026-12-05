import { ChevronDown as ChevronDownIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Skeleton from '@/components/Skeleton';
import type { Category } from '@/types/category';
import { cn } from '@/utils/cn';

type SidebarProps = {
  categories: readonly Category[];
  inStockOnly: boolean;
  isLoading?: boolean;
  onSelectCategory: (categorySlug?: string) => void;
  onToggleInStockOnly: (inStockOnly: boolean) => void;
  selectedCategory?: string;
};

const categoryButtonClassName = `w-full rounded-lg px-3 py-2 text-left text-xs font-medium
  wrap-anywhere text-text-muted hover:bg-surface-raised hover:text-text focus-visible:outline-2
  focus-visible:outline-offset-2 focus-visible:outline-focus aria-pressed:bg-linear-to-r aria-pressed:from-accent/30
  aria-pressed:to-selected aria-pressed:font-semibold aria-pressed:text-text sm:text-sm`;

export default function Sidebar({
  categories,
  inStockOnly,
  isLoading = false,
  onSelectCategory,
  onToggleInStockOnly,
  selectedCategory,
}: SidebarProps) {
  const { t } = useTranslation('catalog');
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  return (
    <aside
      className="min-w-0 rounded-xl border border-border/40 bg-surface bg-linear-to-b from-surface-raised/50 to-surface
        shadow-lg shadow-black/25 lg:w-60 lg:shrink-0"
    >
      <button
        aria-controls={panelId}
        aria-expanded={isOpen}
        className="flex h-9 w-full items-center justify-between gap-2 rounded-xl px-4 text-left text-sm font-bold
          hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus
          sm:h-12 sm:text-base lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
        type="button"
      >
        {t('filters.title')}

        <ChevronDownIcon aria-hidden="true" className={cn('size-4 text-text-muted', isOpen && 'rotate-180')} />
      </button>

      <div className={cn('space-y-4 p-4 lg:block', !isOpen && 'hidden')} id={panelId}>
        <h2 className="hidden font-bold lg:block">{t('filters.title')}</h2>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium sm:text-sm">
          <input
            checked={inStockOnly}
            className="size-4 shrink-0 accent-accent focus-visible:outline-2 focus-visible:outline-offset-2
              focus-visible:outline-focus"
            onChange={(event) => onToggleInStockOnly(event.target.checked)}
            type="checkbox"
          />

          {t('filters.inStockOnly')}
        </label>

        <section className="border-t border-border/40 pt-4">
          <h2 className="text-sm font-bold sm:text-base">{t('filters.categories')}</h2>

          <ul aria-busy={isLoading} className="mt-2 max-h-64 space-y-1 overflow-y-auto p-1">
            <li>
              <button
                aria-pressed={selectedCategory === undefined}
                className={categoryButtonClassName}
                onClick={() => onSelectCategory(undefined)}
                type="button"
              >
                {t('filters.allCategories')}
              </button>
            </li>

            {isLoading
              ? Array.from({ length: 6 }, (_, index) => (
                  <li key={index}>
                    <Skeleton className="h-8 rounded-lg sm:h-9" />
                  </li>
                ))
              : categories.map((category) => (
                  <li key={category.id}>
                    <button
                      aria-pressed={selectedCategory === category.slug}
                      className={categoryButtonClassName}
                      onClick={() => onSelectCategory(category.slug)}
                      type="button"
                    >
                      {category.name}
                    </button>
                  </li>
                ))}
          </ul>
        </section>
      </div>
    </aside>
  );
}
