import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { X } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { LoadingButton } from '@/components/custom/loading-button';
import { PasswordChangedSuccess } from '@/components/custom/password-changed-success';
import { PasswordField } from '@/components/custom/password-field';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  changePasswordFormSchema,
  type ChangePasswordFormValues,
} from '../schemas';

export type PasswordChangeResult =
  | { ok: true }
  | {
      ok: false;
      message?: string;
      fields?: Partial<Record<keyof ChangePasswordFormValues, string>>;
    };

export interface ProfilePasswordDialogProps {
  open: boolean;
  sessionKey?: number;
  onClose: () => void;
  onChangePassword: (input: {
    oldPassword: string;
    newPassword: string;
  }) => Promise<PasswordChangeResult>;
}

function ProfilePasswordDialogBody({
  onBusyChange,
  onClose,
  onChangePassword,
}: {
  onBusyChange: (busy: boolean) => void;
  onClose: () => void;
  onChangePassword: ProfilePasswordDialogProps['onChangePassword'];
}) {
  const [isPending, setIsPending] = useState(false);
  const [isSucceeded, setIsSucceeded] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: { oldPassword: '', password: '', confirmPassword: '' },
  });
  const watchedPassword = useWatch({
    control: form.control,
    name: 'password',
    defaultValue: '',
  });
  const watchedConfirm = useWatch({
    control: form.control,
    name: 'confirmPassword',
    defaultValue: '',
  });
  const hasMinLength = watchedPassword.length >= 6;
  const passwordsMatch =
    watchedPassword.length > 0 && watchedPassword === watchedConfirm;

  const handleSubmit = form.handleSubmit(async ({ oldPassword, password }) => {
    if (isPending) return;
    setServerError(null);
    setIsPending(true);
    onBusyChange(true);
    try {
      const result = await onChangePassword({
        oldPassword,
        newPassword: password,
      });
      if (result.ok) {
        form.reset();
        setIsSucceeded(true);
        return;
      }
      if (result.fields) {
        let appliedFieldError = false;
        for (const field of [
          'oldPassword',
          'password',
          'confirmPassword',
        ] as const) {
          const message = result.fields[field];
          if (message) {
            form.setError(field, { type: 'server', message });
            appliedFieldError = true;
          }
        }
        if (!appliedFieldError && result.message) {
          setServerError(result.message);
        }
      } else if (result.message) {
        setServerError(result.message);
      }
    } catch (error) {
      if (!axios.isCancel(error)) {
        setServerError(
          error instanceof Error
            ? error.message
            : 'تغییر رمز عبور انجام نشد. دوباره تلاش کنید.',
        );
      }
    } finally {
      setIsPending(false);
      onBusyChange(false);
    }
  });

  if (isSucceeded) {
    return (
      <div className="p-4">
        <DialogTitle className="sr-only">
          رمز عبور با موفقیت تغییر کرد
        </DialogTitle>
        <DialogDescription className="sr-only">
          رمز عبور حساب کاربری شما به‌روزرسانی شد.
        </DialogDescription>
        <PasswordChangedSuccess
          description="رمز عبور حساب کاربری شما با موفقیت به‌روزرسانی شد."
          action={
            <Button
              type="button"
              variant="link"
              onClick={onClose}
              className="min-h-11 text-button-md font-bold text-primary-60 hover:text-primary-70"
            >
              بازگشت به پروفایل
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-2.5 border-b border-primary-20/70 px-4 py-3.5 sm:px-5">
        <Button
          type="button"
          variant="ghost"
          size="icon-md"
          disabled={isPending}
          onClick={onClose}
          aria-label="بستن پنجره"
          className="hover:text-neutral-90 size-8 shrink-0 rounded-lg text-neutral-70"
        >
          <X aria-hidden="true" className="size-5" />
        </Button>
        <DialogTitle className="text-heading-5 font-bold text-primary-80">
          تغییر رمز عبور
        </DialogTitle>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-5 max-sm:pb-7"
      >
        <DialogDescription className="text-caption leading-5 text-neutral-70">
          رمز عبور فعلی و رمز عبور جدید خود را وارد کنید.
        </DialogDescription>
        <PasswordField
          label="رمز عبور فعلی"
          fieldSize="lg"
          autoComplete="current-password"
          disabled={isPending}
          error={form.formState.errors.oldPassword?.message}
          {...form.register('oldPassword', {
            onChange: () => {
              if (serverError) setServerError(null);
            },
          })}
        />
        <PasswordField
          label="رمز عبور جدید"
          fieldSize="lg"
          autoComplete="new-password"
          disabled={isPending}
          error={form.formState.errors.password?.message}
          {...form.register('password', {
            onChange: () => {
              if (serverError) setServerError(null);
            },
          })}
        />
        <ul className="flex flex-col gap-1.5 px-1 text-caption text-neutral-60">
          <li className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${
                hasMinLength ? 'bg-success-50' : 'bg-neutral-40'
              }`}
            />
            <span className={hasMinLength ? 'text-success-70' : undefined}>
              حداقل ۶ کاراکتر
            </span>
          </li>
          <li className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${
                passwordsMatch ? 'bg-success-50' : 'bg-neutral-40'
              }`}
            />
            <span className={passwordsMatch ? 'text-success-70' : undefined}>
              تطابق رمز عبور جدید و تکرار آن
            </span>
          </li>
        </ul>
        <PasswordField
          label="تأیید رمز عبور"
          fieldSize="lg"
          autoComplete="new-password"
          disabled={isPending}
          error={form.formState.errors.confirmPassword?.message}
          {...form.register('confirmPassword', {
            onChange: () => {
              if (serverError) setServerError(null);
            },
          })}
        />
        {serverError && (
          <p
            role="alert"
            className="rounded-xl border border-danger-30 bg-danger-10 px-3 py-2 text-caption font-medium text-danger-60"
          >
            {serverError}
          </p>
        )}
        <LoadingButton
          type="submit"
          size="lg"
          radius="lg"
          className="h-11 w-full rounded-xl text-button-md max-sm:mt-auto"
          isLoading={isPending}
          disabled={isPending}
          loadingText="در حال ذخیره…"
        >
          ذخیره رمز عبور
        </LoadingButton>
      </form>
    </>
  );
}

export function ProfilePasswordDialog({
  open,
  sessionKey = 0,
  onClose,
  onChangePassword,
}: ProfilePasswordDialogProps) {
  const [isBusy, setIsBusy] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isBusy) onClose();
      }}
    >
      <DialogContent className="max-w-md rounded-2xl max-sm:inset-0 max-sm:h-dvh max-sm:max-h-dvh max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-t-2xl max-sm:rounded-b-none">
        <ProfilePasswordDialogBody
          key={sessionKey}
          onBusyChange={setIsBusy}
          onClose={onClose}
          onChangePassword={onChangePassword}
        />
      </DialogContent>
    </Dialog>
  );
}
