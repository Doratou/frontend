import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoadingButton } from '@/components/custom/loading-button';
import { authApi } from '@/features/auth/api/auth-api';
import type { ResetGrant } from '@/features/auth/types';
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from '@/features/auth/schemas';
import { useAuthFlow } from '@/features/auth/hooks/use-auth-flow';
import { useAuthMutation } from '@/features/auth/hooks/use-auth-mutation';
import { useCountdown } from '@/hooks/use-countdown';
import { AuthRecovery } from './auth-form-parts';
import { applyAuthFieldErrors } from './auth-form-errors';
import { PasswordPairFields } from './password-pair-fields';

export function ResetPasswordForm({
  grant,
  disabled,
  onSuccess,
}: {
  grant: ResetGrant;
  disabled: boolean;
  onSuccess: () => void;
}) {
  const flow = useAuthFlow();
  const reset = useAuthMutation(authApi.resetPassword);
  const remaining = useCountdown(grant.expiresAt);
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  if (remaining === 0 && !reset.isPending) return <AuthRecovery reset />;
  return (
    <form
      noValidate
      className="flex min-w-0 flex-col gap-(--auth-form-gap)"
      onSubmit={form.handleSubmit(({ password }) => {
        if (disabled || remaining === 0) return;
        reset.mutate(
          { password, identifier: grant.identifier },
          {
            onSuccess: () => {
              form.reset();
              flow.setResetGrant(null);
              flow.setChallenge(null);
              onSuccess();
            },
            onError: (error) =>
              applyAuthFieldErrors(error, form.setError, [
                'password',
                'confirmPassword',
              ]),
          },
        );
      })}
    >
      <p className="text-center text-paragraph-sm text-muted-foreground">
        رمز عبور جدید خود را وارد کنید.
      </p>
      <PasswordPairFields
        register={form.register}
        errors={form.formState.errors}
        disabled={disabled}
        onPasswordChange={() => reset.reset()}
      />
      <LoadingButton
        type="submit"
        size="lg"
        radius="lg"
        className="auth-action w-full text-button-md"
        isLoading={reset.isPending}
        disabled={disabled}
        loadingText="در حال ذخیره…"
      >
        ذخیره رمز عبور
      </LoadingButton>
    </form>
  );
}
