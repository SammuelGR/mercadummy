import { LoaderCircle as LoaderCircleIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { cn } from '@/utils/cn';

import { buttonBaseClasses, buttonVariantClasses } from './styles';
import type { ButtonVariant } from './styles';

type ButtonProps = ComponentProps<'button'> & {
  isLoading?: boolean;
  loadingText?: string;
  variant?: ButtonVariant;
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
      className={cn(buttonBaseClasses, buttonVariantClasses[variant], className)}
      disabled={disabled || isLoading}
      type={type}
    >
      {isLoading && <LoaderCircleIcon aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-spin" />}

      {isLoading && loadingText ? loadingText : children}
    </button>
  );
}
