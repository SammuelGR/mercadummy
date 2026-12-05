import { Eye as EyeIcon, EyeOff as EyeOffIcon } from 'lucide-react';
import { type ComponentProps, useState } from 'react';
import { useTranslation } from 'react-i18next';

import TextInput from '@/components/TextInput';
import { cn } from '@/utils/cn';

type PasswordFieldProps = Omit<ComponentProps<typeof TextInput>, 'rightElement' | 'type'> & {
  isVisible?: boolean;
  onVisibilityChange?: (isVisible: boolean) => void;
};

export default function PasswordField({ className, isVisible, onVisibilityChange, ...props }: PasswordFieldProps) {
  const { t } = useTranslation();
  const [uncontrolledVisible, setUncontrolledVisible] = useState(false);
  const visible = isVisible ?? uncontrolledVisible;

  function handleToggleVisibility() {
    const nextVisible = !visible;

    if (isVisible === undefined) {
      setUncontrolledVisible(nextVisible);
    }

    onVisibilityChange?.(nextVisible);
  }

  return (
    <TextInput
      {...props}
      className={cn('pr-10', className)}
      rightElement={
        <button
          aria-label={visible ? t('passwordVisibility.hide') : t('passwordVisibility.show')}
          aria-pressed={visible}
          className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 place-items-center rounded-md
            text-text-muted transition-colors duration-150 hover:text-text focus-visible:outline-2
            focus-visible:outline-offset-2 focus-visible:outline-focus"
          onClick={handleToggleVisibility}
          type="button"
        >
          {visible ? (
            <EyeOffIcon aria-hidden="true" className="size-4" />
          ) : (
            <EyeIcon aria-hidden="true" className="size-4" />
          )}
        </button>
      }
      type={visible ? 'text' : 'password'}
    />
  );
}
