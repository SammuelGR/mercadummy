import type { ReactNode } from 'react';

import { cardClasses } from '@/styles/card';
import { cn } from '@/utils/cn';

type StateCardVariant = 'default' | 'error' | 'success';

type StateCardAction = {
  label: string;
  onClick?: () => void;
};

type StateCardProps = {
  action?: StateCardAction;
  className?: string;
  description: string;
  icon: ReactNode;
  title: string;
  variant?: StateCardVariant;
};

const iconContainerStyles: Record<StateCardVariant, string> = {
  default: 'border-border/50 bg-surface-raised/80 text-accent',
  error: 'border-error/30 bg-error/10 text-error',
  success: 'border-success/30 bg-success/10 text-success',
};

export default function StateCard({
  action,
  className,
  description,
  icon,
  title,
  variant = 'default',
}: StateCardProps) {
  return (
    <div
      className={cn(
        cardClasses,
        'flex min-h-80 flex-col items-center justify-center px-6 py-12 text-center',
        className,
      )}
    >
      <div className={cn('grid size-14 place-items-center rounded-xl border', iconContainerStyles[variant])}>
        {icon}
      </div>

      <h2 className="mt-5 text-lg font-semibold text-text">{title}</h2>

      <p className="mt-2 max-w-md text-sm text-text-muted">{description}</p>

      {action && (
        <button
          className="mt-6 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition-colors
            duration-150 hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-focus"
          onClick={action.onClick}
          type="button"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
