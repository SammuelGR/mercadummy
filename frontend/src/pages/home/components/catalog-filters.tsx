import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import type { Category } from '@/types/catalog';

interface CatalogFiltersProps {
  categories: Category[];
  isLoadingCategories: boolean;
  categoryError: boolean;
  selectedCategory: string;
  inStockOnly: boolean;
  hasFilters: boolean;
  onCategoryChange: (category: string) => void;
  onInStockChange: (inStock: boolean) => void;
  onClear: () => void;
  onRetryCategories: () => void;
}

export default function CatalogFilters({
  categories,
  isLoadingCategories,
  categoryError,
  selectedCategory,
  inStockOnly,
  hasFilters,
  onCategoryChange,
  onInStockChange,
  onClear,
  onRetryCategories,
}: CatalogFiltersProps) {
  const { t } = useTranslation();

  return (
    <aside className="space-y-6" aria-label={t('catalog.filtersLabel')}>
      <div className="flex items-center justify-between border-b border-[#3B344B] pb-3">
        <h2 className="text-sm font-bold text-[#F6F2FA]">{t('catalog.refine')}</h2>
        {hasFilters && (
          <button className="text-xs font-semibold text-[#F291C3] hover:text-[#FFACD5]" type="button" onClick={onClear}>
            {t('catalog.clearAll')}
          </button>
        )}
      </div>

      <fieldset className="space-y-3">
        <legend className="mb-3 text-xs font-bold uppercase tracking-wide text-[#BEB4CB]">
          {t('catalog.availability')}
        </legend>
        <label className="flex min-h-8 cursor-pointer items-center gap-3 text-sm text-[#F6F2FA]">
          <input
            className="size-4 accent-[#F291C3]"
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => onInStockChange(event.target.checked)}
          />
          {t('catalog.inStockOnly')}
        </label>
      </fieldset>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#BEB4CB]">{t('catalog.categories')}</h3>
          <span className="text-xs tabular-nums text-[#BEB4CB]">{categories.length.toString().padStart(2, '0')}</span>
        </div>
        {isLoadingCategories && (
          <div className="space-y-3" aria-label={t('common.loading')}>
            <div className="h-3 w-3/4 animate-pulse rounded bg-[#242031]" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-[#242031]" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-[#242031]" />
          </div>
        )}
        {categoryError && (
          <div className="space-y-2 text-sm">
            <p className="text-[#FF9EA7]">{t('catalog.categoriesError')}</p>
            <button className="font-semibold text-[#F291C3] underline" type="button" onClick={onRetryCategories}>
              {t('common.tryAgain')}
            </button>
          </div>
        )}
        {!isLoadingCategories && !categoryError && (
          <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
            <CategoryButton
              selected={selectedCategory === ''}
              label={t('catalog.allProducts')}
              onClick={() => onCategoryChange('')}
            />
            {categories.map((category) => (
              <CategoryButton
                key={category.id}
                selected={selectedCategory === category.slug}
                label={category.name}
                onClick={() => onCategoryChange(category.slug)}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

function CategoryButton({ selected, label, onClick }: { selected: boolean; label: string; onClick: () => void }) {
  return (
    <button
      className={cn(
        'flex min-h-10 w-full items-center justify-between rounded-lg px-3 text-left text-sm transition-colors hover:bg-[#242031] focus-visible:outline-2 focus-visible:outline-[#CFABFF]',
        selected && 'bg-[#35203E] font-semibold text-[#FFACD5]',
      )}
      type="button"
      aria-pressed={selected}
      onClick={onClick}
    >
      <span>{label}</span>
      {selected && (
        <span className="text-[#F291C3]" aria-hidden="true">
          ✓
        </span>
      )}
    </button>
  );
}
