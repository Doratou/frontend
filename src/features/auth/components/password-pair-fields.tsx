import type {
  FieldErrors,
  FieldValues,
  Path,
  UseFormRegister,
} from 'react-hook-form';
import { PasswordField } from '@/components/custom/password-field';

type PasswordPairFieldsValues = FieldValues & {
  password: string;
  confirmPassword: string;
};

export interface PasswordPairFieldsProps<
  TFieldValues extends PasswordPairFieldsValues,
> {
  register: UseFormRegister<TFieldValues>;
  errors: FieldErrors<TFieldValues>;
  disabled?: boolean;
  passwordLabel?: string;
  confirmLabel?: string;
  passwordDescription?: string;
  onPasswordChange?: () => void;
}

export function PasswordPairFields<
  TFieldValues extends PasswordPairFieldsValues,
>({
  register,
  errors,
  disabled,
  passwordLabel = 'رمز عبور جدید',
  confirmLabel = 'تأیید رمز عبور',
  passwordDescription,
  onPasswordChange,
}: PasswordPairFieldsProps<TFieldValues>) {
  const passwordName = 'password' as Path<TFieldValues>;
  const confirmName = 'confirmPassword' as Path<TFieldValues>;
  const passwordError =
    typeof errors.password?.message === 'string'
      ? errors.password.message
      : undefined;
  const confirmError =
    typeof errors.confirmPassword?.message === 'string'
      ? errors.confirmPassword.message
      : undefined;

  return (
    <>
      <PasswordField
        label={passwordLabel}
        fieldSize="lg"
        autoComplete="new-password"
        disabled={disabled}
        description={passwordError ? undefined : passwordDescription}
        error={passwordError}
        {...register(passwordName, { onChange: onPasswordChange })}
      />
      <PasswordField
        label={confirmLabel}
        fieldSize="lg"
        autoComplete="new-password"
        disabled={disabled}
        error={confirmError}
        {...register(confirmName, { onChange: onPasswordChange })}
      />
    </>
  );
}
