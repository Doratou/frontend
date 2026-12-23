import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router';
import { TextField } from '@/components/custom/text-field';
import { LoadingButton } from '@/components/custom/loading-button';
import { authApi } from '@/features/auth/api/auth-api';
import {
  AuthError,
  isAccountExistsError,
} from '@/features/auth/api/auth-error';
import { signUpSchema, type SignUpValues } from '@/features/auth/schemas';
import { useAuthFlow } from '@/features/auth/hooks/use-auth-flow';
import { useAuthMutation } from '@/features/auth/hooks/use-auth-mutation';
import { useCountdown } from '@/hooks/use-countdown';
import { formatNumber } from '@/utils/format';
import { applyAuthFieldErrors } from './auth-form-errors';
import { PasswordPairFields } from './password-pair-fields';

export function SignupForm({ disabled }: { disabled: boolean }) {
  const flow = useAuthFlow();
  const navigate = useNavigate();
  const signup = useAuthMutation(authApi.requestCode);
  const cooldown = useCountdown(
    signup.error instanceof AuthError ? signup.error.retryAt : null,
  );
  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      identifier: flow.identifier,
      password: '',
      confirmPassword: '',
    },
  });
  return (
    <form
      noValidate
      className="flex min-w-0 flex-col gap-(--auth-form-gap)"
      onSubmit={form.handleSubmit((values) => {
        if (disabled || cooldown > 0) return;
        flow.setIdentifier(values.identifier);
        signup.mutate(
          { identifier: values.identifier, purpose: 'signup' },
          {
            onSuccess: (challenge) => {
              flow.setRegistration({
                identifier: values.identifier,
                password: values.password,
              });
              flow.setChallenge(challenge);
              form.reset();
              void navigate('/signup/verify');
            },
            onError: (error) => {
              if (isAccountExistsError(error)) {
                flow.setIdentifier(values.identifier);
                void navigate('/login', { replace: true });
                return;
              }
              applyAuthFieldErrors(error, form.setError, [
                'identifier',
                'password',
                'confirmPassword',
              ]);
            },
          },
        );
      })}
    >
      <p className="text-paragraph-sm text-muted-foreground">
        اطلاعات حساب جدید را وارد کنید.
      </p>
      <TextField
        label="ایمیل یا شماره موبایل"
        fieldSize="lg"
        dir="ltr"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        disabled={disabled}
        error={form.formState.errors.identifier?.message}
        {...form.register('identifier', {
          onBlur: () => flow.setIdentifier(form.getValues('identifier')),
        })}
      />
      <PasswordPairFields
        register={form.register}
        errors={form.formState.errors}
        disabled={disabled}
        passwordLabel="رمز عبور"
        confirmLabel="تکرار رمز عبور"
        passwordDescription="رمز عبور باید حداقل ۶ نویسه باشد."
      />
      <LoadingButton
        type="submit"
        size="lg"
        radius="lg"
        className="auth-action w-full text-button-md"
        isLoading={signup.isPending}
        disabled={disabled || cooldown > 0}
        loadingText="در حال ثبت درخواست…"
      >
        {cooldown > 0
          ? `تلاش دوباره پس از ${formatNumber(cooldown)} ثانیه`
          : 'ثبت‌نام'}
      </LoadingButton>
    </form>
  );
}
