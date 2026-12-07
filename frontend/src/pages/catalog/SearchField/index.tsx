import { Search as SearchIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type SearchFieldProps = {
  onChange: (value: string) => void;
  value: string;
};

export default function SearchField({ onChange, value }: SearchFieldProps) {
  const { t } = useTranslation('catalog');
  const label = t('searchProducts');

  return (
    <div className="relative lg:w-3/4 lg:max-w-4xl">
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted sm:size-5"
      />

      <input
        aria-label={label}
        className="h-9 w-full rounded-xl border border-border/60 bg-surface-raised/80 pr-3 pl-9 text-sm
          placeholder:text-xs placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-offset-2
          focus-visible:outline-focus sm:pl-10 sm:placeholder:text-sm"
        maxLength={100}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
        type="search"
        value={value}
      />
    </div>
  );
}
