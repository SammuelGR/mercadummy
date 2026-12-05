import type { TFunction } from 'i18next';
import { z } from 'zod';

export function createLoginSchema(t: TFunction<'login'>) {
  return z.object({
    email: z
      .string()
      .min(1, t('validation.email.required'))
      .max(254, t('validation.email.maxLength'))
      .pipe(z.email(t('validation.email.invalid'))),
    password: z.string().min(1, t('validation.password.required')).max(128, t('validation.password.maxLength')),
  });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
