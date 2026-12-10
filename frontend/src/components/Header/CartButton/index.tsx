import { Link } from '@tanstack/react-router';
import { ShoppingCart as ShoppingCartIcon } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCart } from '@/hooks/useCart';
import { cn } from '@/utils/cn';

type CartButtonProps = {
  isAuthenticated: boolean;
  isLoading: boolean;
};

const baseCartButtonClassName =
  'inline-flex h-9 items-center gap-2 rounded-xl border border-accent/40 bg-linear-to-r from-accent/25 to-selected ' +
  'px-3 text-sm font-semibold text-text transition-colors duration-150 focus-visible:outline-2 ' +
  'focus-visible:outline-offset-2 focus-visible:outline-focus sm:px-3.5';

export default function CartButton({ isAuthenticated, isLoading }: CartButtonProps) {
  const { t } = useTranslation();
  const { totalQuantity } = useCart();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const promptTitleId = useId();

  useEffect(() => {
    if (!isPopoverOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsPopoverOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsPopoverOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPopoverOpen]);

  if (isAuthenticated) {
    return (
      <Link
        aria-label={t('header.cart')}
        className={cn(baseCartButtonClassName, 'hover:border-accent hover:from-accent/40')}
        to="/cart"
      >
        <ShoppingCartIcon aria-hidden="true" className="size-4 text-accent" />

        <span className="hidden sm:inline">{t('header.cart')}</span>

        {totalQuantity > 0 && (
          <span
            className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 py-0.5 text-xs
              leading-none font-bold text-on-accent tabular-nums"
          >
            {totalQuantity}
          </span>
        )}
      </Link>
    );
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        aria-expanded={isPopoverOpen}
        aria-haspopup="dialog"
        aria-label={t('header.cart')}
        className={cn(
          baseCartButtonClassName,
          'enabled:hover:border-accent enabled:hover:from-accent/40 disabled:opacity-60',
        )}
        disabled={isLoading}
        onClick={() => setIsPopoverOpen((open) => !open)}
        type="button"
      >
        <ShoppingCartIcon aria-hidden="true" className="size-4 text-accent" />

        <span className="hidden sm:inline">{t('header.cart')}</span>
      </button>

      {isPopoverOpen && (
        <dialog
          aria-labelledby={promptTitleId}
          className="absolute top-full right-0 left-auto z-40 m-0 mt-2 w-64 rounded-xl border border-border
            bg-surface-raised p-4 text-text shadow-[0_8px_24px_rgb(0_0_0/28%)]"
          open
        >
          <p className="text-sm font-semibold text-text" id={promptTitleId}>
            {t('header.cartPrompt.title')}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-text-muted">{t('header.cartPrompt.description')}</p>

          <div className="mt-3.5 flex items-center gap-2">
            <Link
              className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-accent px-3 text-xs
                font-semibold text-on-accent transition-colors duration-150 hover:bg-accent/90
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              onClick={() => setIsPopoverOpen(false)}
              to="/login"
            >
              {t('header.login')}
            </Link>

            <Link
              className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-control-border/70
                bg-surface/60 px-3 text-xs font-medium text-text transition-colors duration-150
                hover:border-control-border hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-focus"
              onClick={() => setIsPopoverOpen(false)}
              to="/register"
            >
              {t('header.register')}
            </Link>
          </div>
        </dialog>
      )}
    </div>
  );
}
