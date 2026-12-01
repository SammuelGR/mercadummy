import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export default function SiteHeader() {
  const { t } = useTranslation();
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-[#3B344B] bg-[#191623]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 text-lg font-bold tracking-tight text-[#F6F2FA]">
          <span className="grid size-9 place-items-center rounded-xl bg-[#F291C3] text-xl font-extrabold text-[#211122]">
            m
          </span>
          <span>{t('appName')}</span>
        </Link>

        <div className="relative">
          <button
            type="button"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#81728F] px-4 text-sm font-semibold text-[#F6F2FA] transition-colors hover:bg-[#242031] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CFABFF]"
            aria-expanded={cartOpen}
            onClick={() => setCartOpen((open) => !open)}
          >
            <CartIcon />
            {t('header.cart')}
          </button>
          {cartOpen && (
            <div className="absolute right-0 mt-3 w-72 rounded-xl border border-[#3B344B] bg-[#191623] p-5 shadow-[0_8px_24px_rgb(0_0_0_/_28%)]">
              <button
                type="button"
                className="absolute right-3 top-2 rounded p-1 text-xl text-[#BEB4CB] hover:text-[#F6F2FA]"
                aria-label={t('common.close')}
                onClick={() => setCartOpen(false)}
              >
                ×
              </button>
              <h2 className="pr-5 text-base font-semibold">{t('header.cartGuestTitle')}</h2>
              <p className="mt-2 text-sm leading-6 text-[#BEB4CB]">{t('header.cartGuestDescription')}</p>
              <div className="mt-4 grid gap-2">
                <a
                  className="rounded-lg bg-[#F291C3] px-4 py-2.5 text-center text-sm font-semibold text-[#211122] hover:bg-[#FFACD5]"
                  href="/login"
                >
                  {t('header.signIn')}
                </a>
                <a
                  className="rounded-lg border border-[#81728F] px-4 py-2.5 text-center text-sm font-semibold text-[#F6F2FA] hover:bg-[#242031]"
                  href="/register"
                >
                  {t('header.register')}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function CartIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
      <path
        d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 1.9-1.4L21 8H6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <circle cx="9.5" cy="19" r="1.2" fill="currentColor" />
      <circle cx="18" cy="19" r="1.2" fill="currentColor" />
    </svg>
  );
}
