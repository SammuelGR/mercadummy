import { LoaderCircle as LoaderCircleIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

type ButtonProps = ComponentProps<'button'> & {
  isLoading?: boolean;
  loadingText?: string;
  variant?: ButtonVariant;
};

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent enabled:hover:bg-accent/90',
  secondary:
    'border border-control-border/70 bg-surface-raised/80 text-text enabled:hover:border-control-border enabled:hover:bg-surface-raised',
  danger: 'bg-error text-on-accent enabled:hover:bg-error/90',
};

export default function Button({
  children,
  className,
  disabled,
  isLoading = false,
  loadingText,
  type = 'button',
  variant = 'primary',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      aria-busy={isLoading || undefined}
      className={cn(
        `inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors
        duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus
        disabled:opacity-60`,
        variantStyles[variant],
        className,
      )}
      disabled={disabled || isLoading}
      type={type}
    >
      {isLoading && <LoaderCircleIcon aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-spin" />}

      {isLoading && loadingText ? loadingText : children}
    </button>
  );
}
