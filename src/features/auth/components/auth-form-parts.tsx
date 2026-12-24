import { Link, useNavigate } from 'react-router';
import { KeyRound, MessageSquareText } from 'lucide-react';
import googleIcon from '@/assets/auth/google.png';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/custom/loading-button';
import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import { isGoogleAuthEnabled } from '@/features/auth/lib/google-auth';
import { useGoogleSignIn } from '@/features/auth/hooks/use-google-sign-in';

type AuthMethod = 'password' | 'code';

const AUTH_METHOD_OPTIONS: readonly SegmentedOption<AuthMethod>[] = [
  {
    id: 'password',
    label: 'رمز عبور',
    icon: (
      <KeyRound aria-hidden="true" className="size-3.5 shrink-0 sm:size-4" />
    ),
  },
  {
    id: 'code',
    label: 'کد یکبار مصرف',
    icon: (
      <MessageSquareText
        aria-hidden="true"
        className="size-3.5 shrink-0 sm:size-4"
      />
    ),
  },
];

export function AuthMethods({
  active,
  disabled,
}: {
  active: AuthMethod;
  disabled: boolean;
}) {
  const navigate = useNavigate();

  const handleMethodChange = (method: AuthMethod) => {
    if (disabled || method === active) return;
    void navigate(method === 'password' ? '/login' : '/login/code');
  };

  return (
    <SegmentedSwitch
      options={AUTH_METHOD_OPTIONS}
      value={active}
      onChange={handleMethodChange}
      size="sm"
      tone="primary"
      equalGrid
      fullWidth
      disabled={disabled}
      ariaLabel="روش ورود"
      className="rounded-md p-1 [&_button]:min-h-9 [&_button]:rounded-sm [&_button]:py-1.5 [&_button]:text-xs sm:[&_button]:min-h-10 sm:[&_button]:py-2 sm:[&_button]:text-button-sm [&_span[aria-hidden]]:rounded-sm"
    />
  );
}

export function AuthFooter({
  signup,
  disabled,
}: {
  signup: boolean;
  disabled: boolean;
}) {
  const googleEnabled = isGoogleAuthEnabled();
  const { signIn: signInWithGoogle, isPending: isGoogleSigningIn } =
    useGoogleSignIn();

  return (
    <div className="flex min-w-0 flex-col gap-2 lg:gap-3">
      {googleEnabled && (
        <>
          <div
            aria-hidden="true"
            className="flex items-center gap-3 text-button-md"
          >
            <span className="h-px flex-1 bg-primary-50" />
            یا
            <span className="h-px flex-1 bg-primary-50" />
          </div>
          <LoadingButton
            type="button"
            variant="outline"
            size="lg"
            radius="lg"
            className="auth-action w-full text-button-md"
            startIcon={<img src={googleIcon} width="24" height="24" alt="" />}
            isLoading={isGoogleSigningIn}
            loadingText="در حال ورود با گوگل…"
            disabled={disabled || isGoogleSigningIn}
            onClick={signInWithGoogle}
          >
            ورود با حساب گوگل
          </LoadingButton>
        </>
      )}
      <p className="text-center text-caption">
        {signup ? 'حساب کاربری دارید؟' : 'حساب کاربری ندارید؟'}{' '}
        <Button
          asChild
          variant="link"
          disabled={disabled || isGoogleSigningIn}
          className="h-auto min-h-6 px-1 text-caption"
        >
          <Link to={signup ? '/login' : '/signup'}>
            {signup ? 'وارد شوید' : 'ثبت‌نام کنید'}
          </Link>
        </Button>
      </p>
      <p className="text-center text-caption text-neutral-50">
        <Link to="/terms" className="underline-offset-4 hover:underline">
          شرایط استفاده
        </Link>
        {' · '}
        <Link to="/privacy" className="underline-offset-4 hover:underline">
          حریم خصوصی
        </Link>
      </p>
    </div>
  );
}

export function AuthRecovery({
  signup,
  reset,
}: {
  signup?: boolean;
  reset?: boolean;
}) {
  return (
    <div className="space-y-6">
      <p className="text-paragraph-sm text-muted-foreground">
        این مرحله دیگر معتبر نیست. برای ادامه، یک کد تازه درخواست کنید.
      </p>
      <Button asChild size="lg" radius="lg" className="h-11 w-full md:h-14">
        <Link
          to={signup ? '/signup' : reset ? '/forgot-password' : '/login/code'}
        >
          {signup ? 'شروع ثبت‌نام' : 'درخواست کد تازه'}
        </Link>
      </Button>
    </div>
  );
}
