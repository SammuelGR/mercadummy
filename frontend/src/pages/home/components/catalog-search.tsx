import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getSearchSuggestions } from '@/utils/catalog-search';

interface CatalogSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export default function CatalogSearch({ value, onChange }: CatalogSearchProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const suggestions = getSearchSuggestions(value);

  function chooseSuggestion(suggestion: string) {
    onChange(suggestion);
    setIsOpen(false);
    setActiveIndex(-1);
  }

  return (
    <div className="relative z-10 w-full max-w-xl">
      <label className="flex min-h-12 items-center gap-3 rounded-xl border border-[#81728F] bg-[#242031] px-4 transition-colors focus-within:border-[#F291C3] focus-within:ring-2 focus-within:ring-[#F291C3]/20">
        <SearchIcon />
        <span className="sr-only">{t('catalog.searchLabel')}</span>
        <input
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen && suggestions.length > 0}
          aria-controls="catalog-search-suggestions"
          aria-activedescendant={activeIndex >= 0 ? `catalog-search-suggestion-${activeIndex}` : undefined}
          className="min-w-0 flex-1 bg-transparent text-sm text-[#F6F2FA] outline-none placeholder:text-[#BEB4CB]"
          placeholder={t('catalog.searchPlaceholder')}
          value={value}
          onFocus={() => setIsOpen(true)}
          onBlur={() => window.setTimeout(() => setIsOpen(false), 120)}
          onChange={(event) => {
            onChange(event.target.value);
            setActiveIndex(-1);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setIsOpen(false);
            if (event.key === 'ArrowDown' && suggestions.length > 0) {
              event.preventDefault();
              setIsOpen(true);
              setActiveIndex((index) => Math.min(index + 1, suggestions.length - 1));
            }
            if (event.key === 'ArrowUp' && suggestions.length > 0) {
              event.preventDefault();
              setActiveIndex((index) => Math.max(index - 1, 0));
            }
            if (event.key === 'Enter' && isOpen && activeIndex >= 0) {
              event.preventDefault();
              chooseSuggestion(suggestions[activeIndex]);
            }
          }}
        />
        {value && (
          <button
            className="rounded p-1 text-xl leading-none text-[#BEB4CB] hover:text-[#F6F2FA]"
            type="button"
            aria-label={t('common.clearSearch')}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onChange('')}
          >
            ×
          </button>
        )}
      </label>

      {isOpen && suggestions.length > 0 && (
        <ul
          id="catalog-search-suggestions"
          className="absolute left-0 right-0 mt-2 overflow-hidden rounded-xl border border-[#3B344B] bg-[#191623] p-1.5 shadow-[0_8px_24px_rgb(0_0_0_/_28%)]"
          role="listbox"
          aria-label={t('catalog.relatedSearches')}
        >
          {suggestions.map((suggestion, index) => (
            <li key={suggestion}>
              <button
                id={`catalog-search-suggestion-${index}`}
                className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm text-[#BEB4CB] hover:bg-[#242031] hover:text-[#F6F2FA] ${activeIndex === index ? 'bg-[#242031] text-[#F6F2FA]' : ''}`}
                type="button"
                role="option"
                aria-selected={activeIndex === index}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => chooseSuggestion(suggestion)}
              >
                <SearchIcon />
                <span>{t('catalog.searchInstead', { term: suggestion })}</span>
                <span className="ml-auto text-[#F291C3]" aria-hidden="true">
                  ↗
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" className="size-5 shrink-0 text-[#BEB4CB]" fill="none" viewBox="0 0 24 24">
      <circle cx="10.8" cy="10.8" r="6.3" stroke="currentColor" strokeWidth="1.7" />
      <path d="m15.5 15.5 4.1 4.1" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  );
}
