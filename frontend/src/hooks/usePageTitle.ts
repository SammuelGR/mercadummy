import { useEffect } from 'react';

const DEFAULT_PAGE_TITLE = 'Mercadummy';

export function usePageTitle(title?: string) {
  useEffect(() => {
    const normalizedTitle = title?.trim();
    document.title = normalizedTitle ? `${DEFAULT_PAGE_TITLE} | ${normalizedTitle}` : DEFAULT_PAGE_TITLE;

    return () => {
      document.title = DEFAULT_PAGE_TITLE;
    };
  }, [title]);
}
