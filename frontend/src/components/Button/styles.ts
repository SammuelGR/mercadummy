export type ButtonVariant = 'primary' | 'secondary' | 'danger';

export const buttonBaseClasses = `inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold
  transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus
  disabled:opacity-60 aria-disabled:opacity-60`;

export const buttonVariantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent not-disabled:not-aria-disabled:hover:bg-accent/90',
  secondary: `border border-control-border/70 bg-surface-raised/80 text-text
    not-disabled:not-aria-disabled:hover:border-control-border not-disabled:not-aria-disabled:hover:bg-surface-raised`,
  danger: 'bg-error text-on-accent not-disabled:not-aria-disabled:hover:bg-error/90',
};
