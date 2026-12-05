import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import RegisterForm from './Form';

export default function RegisterPage() {
  const { t } = useTranslation('register');

  return (
    <main className="relative flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <section
        className="w-full max-w-md rounded-xl border border-border/40 bg-surface bg-linear-to-b
          from-surface-raised/50 to-surface p-6 shadow-lg shadow-black/25 sm:p-8"
      >
        <header>
          <p className="flex items-center gap-3 text-xs font-medium tracking-[0.25em] text-accent uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-linear-to-r from-transparent to-accent/40" />

            {t('eyebrow')}
          </p>

          <h1 className="mt-2 text-2xl font-bold text-text sm:text-3xl">{t('title')}</h1>
        </header>

        <RegisterForm />

        <p className="mt-6 text-center text-sm text-text-muted">
          {t('loginPrompt')}{' '}
          <Link
            className="font-medium text-accent transition-colors duration-150 hover:text-accent/90
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            to="/login"
          >
            {t('loginLink')}
          </Link>
        </p>
      </section>
    </main>
  );
}
