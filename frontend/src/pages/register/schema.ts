import type { TFunction } from 'i18next';
import { z } from 'zod';

export function createRegisterSchema(t: TFunction<'register'>) {
  return z
    .object({
      fullName: z
        .string()
        .trim()
        .min(1, t('validation.fullName.required'))
        .max(150, t('validation.fullName.maxLength')),
      email: z
        .string()
        .min(1, t('validation.email.required'))
        .max(254, t('validation.email.maxLength'))
        .pipe(z.email(t('validation.email.invalid'))),
      password: z
        .string()
        .min(1, t('validation.password.required'))
        .min(8, t('validation.password.minLength'))
        .max(128, t('validation.password.maxLength')),
      confirmPassword: z.string().min(1, t('validation.confirmPassword.required')),
    })
    .refine((data) => !data.confirmPassword || data.password === data.confirmPassword, {
      message: t('validation.confirmPassword.mismatch'),
      path: ['confirmPassword'],
    });
}

export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>;
