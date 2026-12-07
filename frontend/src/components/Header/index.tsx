import { Link, useMatchRoute, useNavigate } from '@tanstack/react-router';
import {
  ClipboardList as ClipboardListIcon,
  LogIn as LogInIcon,
  LogOut as LogOutIcon,
  ShoppingCart as ShoppingCartIcon,
  UserPlus as UserPlusIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import logoUrl from '@/assets/logo.webp';
import Skeleton from '@/components/Skeleton';
import { useLogout } from '@/hooks/useLogout';
import { useSession } from '@/hooks/useSession';

export default function Header() {
  const { t } = useTranslation();
  const matchRoute = useMatchRoute();
  const navigate = useNavigate();
  const { isAuthenticated, isError, isLoading } = useSession();
  const { logout, isPending: isLoggingOut } = useLogout();

  const isLoginScreen = Boolean(matchRoute({ to: '/login' }));
  const isRegisterScreen = Boolean(matchRoute({ to: '/register' }));
  const isAuthScreen = isLoginScreen || isRegisterScreen;

  const showLogin = isRegisterScreen || (!isAuthScreen && !isLoading && !isError && !isAuthenticated);
  const showRegister = isLoginScreen || (!isAuthScreen && !isLoading && !isError && !isAuthenticated);
  const showCart = !isAuthScreen;
  const showAuthenticatedActions = !isAuthScreen && !isLoading && !isError && isAuthenticated;

  async function handleLogout() {
    try {
      await logout();
      await navigate({ to: '/' });
    } catch {
      // Keep current state when logout fails.
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border/40 bg-surface/65 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          className="inline-flex items-center gap-2.5 rounded-lg text-lg font-bold tracking-normal text-text
            focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus sm:text-xl"
          to="/"
        >
          <img alt="" className="size-8 shrink-0" height={32} src={logoUrl} width={32} />

          <span className="[text-shadow:0_0_10px_color-mix(in_srgb,var(--color-accent)_65%,transparent),0_0_24px_color-mix(in_srgb,var(--color-accent)_40%,transparent)]">
            {t('appName')}
          </span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-3">
          {!isAuthScreen && isLoading && (
            <>
              <Skeleton className="h-9 w-9 rounded-lg sm:w-20" />

              <Skeleton className="h-9 w-9 rounded-lg sm:w-24" />
            </>
          )}

          {showLogin && (
            <Link
              aria-label={t('header.login')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-text-muted
                transition-colors duration-150 hover:bg-surface-raised hover:text-text focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-focus sm:px-3"
              to="/login"
            >
              <LogInIcon aria-hidden="true" className="size-4" />

              <span className="hidden sm:inline">{t('header.login')}</span>
            </Link>
          )}

          {showRegister && (
            <Link
              aria-label={t('header.register')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/60 bg-surface-raised/60
                px-2.5 text-sm font-medium text-text transition-colors duration-150 hover:border-border
                hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-focus sm:px-3"
              to="/register"
            >
              <UserPlusIcon aria-hidden="true" className="size-4" />

              <span className="hidden sm:inline">{t('header.register')}</span>
            </Link>
          )}

          {showAuthenticatedActions && (
            <button
              aria-label={t('header.orders')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-text-muted
                transition-colors duration-150 hover:bg-surface-raised hover:text-text focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-focus sm:px-3"
              type="button"
            >
              <ClipboardListIcon aria-hidden="true" className="size-4" />

              <span className="hidden sm:inline">{t('header.orders')}</span>
            </button>
          )}

          {showCart && (
            <button
              aria-label={t('header.cart')}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-accent/40 bg-linear-to-r
                from-accent/25 to-selected px-3 text-sm font-semibold text-text transition-colors duration-150
                hover:border-accent hover:from-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-focus sm:px-3.5"
              type="button"
            >
              <ShoppingCartIcon aria-hidden="true" className="size-4 text-accent" />

              <span className="hidden sm:inline">{t('header.cart')}</span>
            </button>
          )}

          {showAuthenticatedActions && (
            <button
              aria-label={t('header.logout')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/60 bg-surface-raised/60
                px-2.5 text-sm font-medium text-text-muted transition-colors duration-150 enabled:hover:border-border
                enabled:hover:bg-surface-raised enabled:hover:text-text focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60 sm:px-3"
              disabled={isLoggingOut}
              onClick={() => void handleLogout()}
              type="button"
            >
              <LogOutIcon aria-hidden="true" className="size-4" />

              <span className="hidden sm:inline">{t('header.logout')}</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
