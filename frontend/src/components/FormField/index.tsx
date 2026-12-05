import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

type FormFieldProps = {
  children: ReactNode;
  className?: string;
  error?: string;
  errorId?: string;
  htmlFor: string;
  label: string;
};

export default function FormField({ children, className, error, errorId, htmlFor, label }: FormFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label className="block text-sm font-medium text-text" htmlFor={htmlFor}>
        {label}
      </label>

      {children}

      {error && (
        <p className="text-xs font-medium text-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
