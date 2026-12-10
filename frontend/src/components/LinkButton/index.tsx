import { createLink } from '@tanstack/react-router';
import type { ComponentProps } from 'react';

import { buttonBaseClasses, buttonVariantClasses } from '@/components/Button/styles';
import type { ButtonVariant } from '@/components/Button/styles';
import { cn } from '@/utils/cn';

type LinkButtonBaseProps = ComponentProps<'a'> & {
  variant?: ButtonVariant;
};

function LinkButtonBase({ className, variant = 'primary', ...props }: LinkButtonBaseProps) {
  return <a {...props} className={cn(buttonBaseClasses, buttonVariantClasses[variant], className)} />;
}

const LinkButton = createLink(LinkButtonBase);

export default LinkButton;
