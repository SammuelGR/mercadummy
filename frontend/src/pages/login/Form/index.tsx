import { revalidateLogic, useForm } from '@tanstack/react-form';
import { useNavigate } from '@tanstack/react-router';
import { CircleAlert as CircleAlertIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, PasswordField, TextInput } from '@/components';
import { useLogin } from '@/hooks/useLogin';
import { ApiError } from '@/services/api';

import { type LoginFormValues, createLoginSchema } from '../schema';

const defaultValues: LoginFormValues = {
  email: '',
  password: '',
};

const loginFieldErrorKeys = {
  email: 'errors.fields.email',
  password: 'errors.fields.password',
} as const satisfies Partial<Record<keyof LoginFormValues, string>>;

type MappedLoginField = keyof typeof loginFieldErrorKeys;

function isMappedLoginField(field: string): field is MappedLoginField {
  return field in loginFieldErrorKeys;
}

export default function LoginForm() {
  const { t } = useTranslation('login');
  const navigate = useNavigate();
  const { login, isPending } = useLogin();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<Partial<Record<keyof LoginFormValues, string>>>({});
  const loginSchema = useMemo(() => createLoginSchema(t), [t]);

  function clearFieldServerError(fieldName: keyof LoginFormValues) {
    setServerFieldErrors((previous) => {
      if (!previous[fieldName]) {
        return previous;
      }

      const next = { ...previous };
      delete next[fieldName];
      return next;
    });
  }

  function handleLoginError(error: unknown) {
    if (error instanceof ApiError) {
      if (error.code === 'INVALID_CREDENTIALS') {
        setSubmitError(t('errors.invalidCredentials'));
        return;
      }

      if (error.code === 'VALIDATION_ERROR') {
        const fieldErrors: Partial<Record<keyof LoginFormValues, string>> = {};

        for (const item of error.fields ?? []) {
          if (isMappedLoginField(item.field)) {
            fieldErrors[item.field] = t(loginFieldErrorKeys[item.field], { defaultValue: item.message });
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
      onDynamic: loginSchema,
    },
    onSubmit: async ({ value }) => {
      setSubmitError(null);
      setServerFieldErrors({});

      const { email, password } = loginSchema.parse(value);

      try {
        await login({ email, password });
        await navigate({ to: '/' });
      } catch (error) {
        handleLoginError(error);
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
              autoComplete="current-password"
              error={field.state.meta.errors[0]?.message ?? serverFieldErrors.password}
              label={t('fields.password.label')}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(event) => {
                clearFieldServerError('password');
                field.handleChange(event.target.value);
              }}
              placeholder={t('fields.password.placeholder')}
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
