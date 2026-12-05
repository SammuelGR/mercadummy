import { type ComponentProps, type ReactNode, useId } from 'react';

import FormField from '@/components/FormField';
import { cn } from '@/utils/cn';

type TextInputProps = Omit<ComponentProps<'input'>, 'children'> & {
  error?: string;
  fieldClassName?: string;
  label: string;
  rightElement?: ReactNode;
};

export default function TextInput({
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  className,
  error,
  fieldClassName,
  id,
  label,
  rightElement,
  type = 'text',
  ...props
}: TextInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [ariaDescribedBy, errorId].filter(Boolean).join(' ') || undefined;

  const input = (
    <input
      {...props}
      aria-describedby={describedBy}
      aria-invalid={ariaInvalid ?? (error ? true : undefined)}
      className={cn(
        `h-10 w-full rounded-lg border border-control-border/70 bg-surface-raised px-3 text-sm text-text
        transition-colors duration-150 placeholder:text-text-muted/70 focus-visible:outline-2
        focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60`,
        error && 'border-error',
        className,
      )}
      id={inputId}
      type={type}
    />
  );

  return (
    <FormField className={fieldClassName} error={error} errorId={errorId} htmlFor={inputId} label={label}>
      {rightElement ? (
        <div className="relative">
          {input}

          {rightElement}
        </div>
      ) : (
        input
      )}
    </FormField>
  );
}
