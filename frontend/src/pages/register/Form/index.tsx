import { revalidateLogic, useForm } from '@tanstack/react-form';
import { useNavigate } from '@tanstack/react-router';
import { CircleAlert as CircleAlertIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, PasswordField, TextInput } from '@/components';
import { useRegister } from '@/hooks/useRegister';
import { ApiError } from '@/services/api';

import { type RegisterFormValues, createRegisterSchema } from '../schema';

const defaultValues: RegisterFormValues = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

const registerFieldErrorKeys = {
  fullName: 'errors.fields.fullName',
  email: 'errors.fields.email',
  password: 'errors.fields.password',
} as const satisfies Partial<Record<keyof RegisterFormValues, string>>;

type MappedRegisterField = keyof typeof registerFieldErrorKeys;

function isMappedRegisterField(field: string): field is MappedRegisterField {
  return field in registerFieldErrorKeys;
}

export default function RegisterForm() {
  const { t } = useTranslation('register');
  const navigate = useNavigate();
  const { register, isPending } = useRegister();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<Partial<Record<keyof RegisterFormValues, string>>>({});
  const registerSchema = useMemo(() => createRegisterSchema(t), [t]);

  function clearFieldServerError(fieldName: keyof RegisterFormValues) {
    setServerFieldErrors((previous) => {
      if (!previous[fieldName]) {
        return previous;
      }

      const next = { ...previous };
      delete next[fieldName];
      return next;
    });
  }

  function handleRegisterError(error: unknown) {
    if (error instanceof ApiError) {
      if (error.code === 'EMAIL_ALREADY_IN_USE') {
        setServerFieldErrors({ email: t('errors.emailInUse') });
        return;
      }

      if (error.code === 'VALIDATION_ERROR') {
        const fieldErrors: Partial<Record<keyof RegisterFormValues, string>> = {};

        for (const item of error.fields ?? []) {
          if (isMappedRegisterField(item.field)) {
            fieldErrors[item.field] = t(registerFieldErrorKeys[item.field], { defaultValue: item.message });
          }
        }

        if (Object.keys(fieldErrors).length > 0) {
          setServerFieldErrors(fieldErrors);
          return;
        }

        setSubmitError(t('errors.validation', { defaultValue: error.message }));
        return;
      }
    }

    setSubmitError(t('errors.unexpected'));
  }

  const form = useForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: registerSchema,
    },
    onSubmit: async ({ value }) => {
      setSubmitError(null);
      setServerFieldErrors({});

      const { fullName, email, password } = registerSchema.parse(value);

      try {
        await register({ fullName, email, password });
        await navigate({ to: '/' });
      } catch (error) {
        handleRegisterError(error);
      }
    },
  });

  return (
    <>
      {submitError && (
        <div
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-error/30 bg-error/10 px-3.5 py-2.5
            text-sm text-error"
          role="alert"
        >
          <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />

          <p>{submitError}</p>
        </div>
      )}

      <form
        className="mt-6 space-y-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <form.Field name="fullName">
          {(field) => (
            <TextInput
              autoComplete="name"
              error={field.state.meta.errors[0]?.message ?? serverFieldErrors.fullName}
              label={t('fields.fullName.label')}
              name={field.name}
              onBlur={() => {
                const trimmed = field.state.value.trim();

                if (trimmed !== field.state.value) {
                  field.handleChange(trimmed);
                }

                field.handleBlur();
              }}
              onChange={(event) => {
                clearFieldServerError('fullName');
                field.handleChange(event.target.value);
              }}
              placeholder={t('fields.fullName.placeholder')}
              value={field.state.value}
            />
          )}
        </form.Field>

        <form.Field name="email">
          {(field) => (
            <TextInput
              autoComplete="email"
              error={field.state.meta.errors[0]?.message ?? serverFieldErrors.email}
              label={t('fields.email.label')}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(event) => {
                clearFieldServerError('email');
                field.handleChange(event.target.value);
              }}
              placeholder={t('fields.email.placeholder')}
              type="email"
              value={field.state.value}
            />
          )}
        </form.Field>

        <form.Field name="password">
          {(field) => (
            <PasswordField
              autoComplete="new-password"
              error={field.state.meta.errors[0]?.message ?? serverFieldErrors.password}
              isVisible={isPasswordVisible}
              label={t('fields.password.label')}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(event) => {
                clearFieldServerError('password');
                field.handleChange(event.target.value);
              }}
              onVisibilityChange={setIsPasswordVisible}
              placeholder={t('fields.password.placeholder')}
              value={field.state.value}
            />
          )}
        </form.Field>

        <form.Field name="confirmPassword">
          {(field) => (
            <PasswordField
              autoComplete="new-password"
              error={field.state.meta.errors[0]?.message}
              isVisible={isPasswordVisible}
              label={t('fields.confirmPassword.label')}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              onVisibilityChange={setIsPasswordVisible}
              placeholder={t('fields.confirmPassword.placeholder')}
              value={field.state.value}
            />
          )}
        </form.Field>

        <Button className="mt-2 w-full" isLoading={isPending} loadingText={t('submitting')} type="submit">
          {t('submit')}
        </Button>
      </form>
    </>
  );
}
