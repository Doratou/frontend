import { useEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Link2, LogIn, UserPlus, Users } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { z } from 'zod';
import doratoMark from '@/assets/auth/dorato-mark.png';
import { ErrorPage } from '@/components/custom/error-page';
import { LoadingButton } from '@/components/custom/loading-button';
import { PasswordField } from '@/components/custom/password-field';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { generateCaptcha, verifyCaptcha } from '@/lib/api/captcha';
import { ApiError, getApiErrorMessage } from '@/lib/api/error';
import { savePostAuthRedirect } from '@/lib/auth-redirect';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { formatNumber } from '@/utils/format';
import { GroupError } from '../../api/group-error';
import { joinGroupWithInviteLink } from '../../api/group-settings-api';
import { groupKeys } from '../../api/query-keys';
import type { GroupSettingsData } from '../../types';
import { InviteCaptchaField } from './InviteCaptchaField';

const JOIN_REDIRECT_DELAY_MS = 2000;

const joinSchema = z.object({
  password: z.string().min(1, 'رمز ورود به اکیپ را وارد کنید.'),
});

type JoinFormValues = z.infer<typeof joinSchema>;

const INVALID_INVITE_CODES = new Set([
  'INVITE_NOT_FOUND',
  'INVITE_DEACTIVATED',
  'INVITE_USES_EXHAUSTED',
]);

function getTitleInitial(title: string): string {
  const cleaned = title.replace(/^اکیپ\s+/, '').trim();
  return cleaned.charAt(0) || 'ا';
}

export function JoinGroupView({ token }: { token: string }) {
  const navigate = useNavigate();
  const authStatus = useAuthStore((state) => state.status);
  const isAuthenticated = authStatus === 'authenticated';
  const queryClient = useQueryClient();
  const redirectTimerRef = useRef<number | null>(null);
  const [joinedGroup, setJoinedGroup] = useState<GroupSettingsData | null>(
    null,
  );
  const [captchaValue, setCaptchaValue] = useState('');
  const [captchaError, setCaptchaError] = useState<string | undefined>(
    undefined,
  );

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const captchaQuery = useQuery({
    queryKey: ['captcha', 'invite-join', token],
    queryFn: ({ signal }) => generateCaptcha(signal),
    enabled: isAuthenticated && !joinedGroup,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const refreshCaptcha = () => {
    setCaptchaValue('');
    setCaptchaError(undefined);
    void captchaQuery.refetch();
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JoinFormValues>({
    resolver: zodResolver(joinSchema),
    defaultValues: { password: '' },
  });

  const joinMutation = useMutation({
    mutationFn: async ({
      password,
      captchaId,
      captchaCode,
    }: {
      password: string;
      captchaId: string;
      captchaCode: string;
    }) => {
      const isValid = await verifyCaptcha(captchaId, captchaCode);
      if (!isValid) {
        throw new ApiError('کد امنیتی نادرست است.', 400);
      }
      return joinGroupWithInviteLink(token, password);
    },
    onSuccess: (group) => {
      setJoinedGroup(group);
      void queryClient.invalidateQueries({ queryKey: groupKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: groupKeys.detail(group.id),
      });
      toast.success(`با موفقیت وارد اکیپ «${group.title}» شدید`, {
        description: 'در حال انتقال به داشبورد اکیپ…',
        duration: JOIN_REDIRECT_DELAY_MS,
      });
      redirectTimerRef.current = window.setTimeout(() => {
        void navigate(`/group/${group.id}`, { replace: true });
      }, JOIN_REDIRECT_DELAY_MS);
    },
    onError: (error) => {
      if (error instanceof GroupError && error.code === 'INVITE_EXPIRED') {
        return;
      }
      // Single-use captcha: always fetch a fresh challenge after a failed attempt
      // so the user never submits a consumed or expired captcha ID.
      if (!(error instanceof GroupError) && error instanceof ApiError) {
        setCaptchaError(error.message);
      }
      setCaptchaValue('');
      void captchaQuery.refetch();
    },
  });

  const errorCode =
    joinMutation.error instanceof GroupError ? joinMutation.error.code : null;
  if (errorCode === 'INVITE_EXPIRED') {
    return <ErrorPage variant="invite-expired" fullScreen />;
  }

  const isInviteInvalid =
    errorCode !== null && INVALID_INVITE_CODES.has(errorCode);
  const errorMessage =
    joinMutation.isError && joinMutation.error instanceof GroupError
      ? errorCode === 'ALREADY_GROUP_MEMBER'
        ? 'شما همین الان هم عضو این اکیپ هستید!'
        : getApiErrorMessage(joinMutation.error, {
            fallback: 'ورود به اکیپ انجام نشد. دوباره تلاش کنید.',
          })
      : joinMutation.isError && !captchaError
        ? getApiErrorMessage(joinMutation.error, {
            fallback: 'ورود به اکیپ انجام نشد. دوباره تلاش کنید.',
          })
        : null;

  const creatorName = joinedGroup?.creator.name;
  const hasRealCreator = Boolean(creatorName) && creatorName !== 'سازنده اکیپ';
  const currentJoinPath = `/join/${encodeURIComponent(token)}`;

  const onSubmit = handleSubmit(({ password }) => {
    if (joinedGroup || !isAuthenticated) return;
    if (!captchaQuery.data) {
      setCaptchaError('لطفاً صبر کنید تا کد امنیتی بارگذاری شود.');
      return;
    }
    if (!captchaValue.trim()) {
      setCaptchaError('کد امنیتی را وارد کنید.');
      return;
    }
    setCaptchaError(undefined);
    joinMutation.mutate({
      password,
      captchaId: captchaQuery.data.captchaId,
      captchaCode: captchaValue,
    });
  });

  return (
    <div className="auth-layout relative isolate flex flex-col items-center bg-background">
      <a
        href="#join-content"
        className="sr-only z-10 bg-card p-3 focus:not-sr-only focus:absolute"
      >
        رفتن به فرم
      </a>
      <div className="auth-backdrop" aria-hidden="true" />

      <Link
        to="/"
        className="auth-brand flex flex-none items-center no-underline outline-offset-4"
        aria-label="دوراتو، صفحه اصلی"
      >
        <img
          src={doratoMark}
          width="136"
          height="136"
          className="size-(--auth-brand-size)"
          alt=""
        />
        <span className="text-(length:--auth-wordmark-size) leading-[1.35] font-extrabold text-primary-70 md:font-black">
          دوراتو
        </span>
      </Link>

      <div className="flex w-full max-w-[32.25rem] flex-none flex-col items-center gap-3 px-4 lg:px-0">
        <main
          id="join-content"
          className="auth-card w-full rounded-2xl bg-white p-5 shadow-[0_12px_32px_rgba(33,24,80,0.12)] sm:p-6 lg:max-w-none lg:px-9 lg:py-7"
        >
          <section className="flex flex-col items-center gap-3 text-center">
            <div className="grid size-12 place-items-center rounded-2xl bg-primary-10 text-primary-60">
              <Link2 className="size-6" aria-hidden="true" />
            </div>

            <span
              className={cn(
                'inline-flex items-center rounded-lg border px-3 py-1 text-caption font-bold',
                isInviteInvalid
                  ? 'border-danger-30 bg-danger-10 text-danger-60'
                  : 'border-success-40/80 bg-success-10 text-success-60',
              )}
            >
              {isInviteInvalid ? 'لینک دعوت نامعتبر' : 'لینک دعوت معتبر'}
            </span>

            <div className="flex flex-col gap-1.5">
              <h1 className="text-neutral-90 text-heading-4 font-extrabold sm:text-heading-3">
                {joinedGroup
                  ? `دعوت به عضویت در اکیپ «${joinedGroup.title}»`
                  : 'دعوت به عضویت در اکیپ'}
              </h1>
              <p className="text-paragraph-sm leading-6 text-neutral-60">
                {joinedGroup
                  ? 'عضویت شما ثبت شد. در حال انتقال به داشبورد اکیپ…'
                  : 'برای پیوستن به این اکیپ، رمز ورود اکیپ و کد امنیتی را وارد کنید.'}
              </p>
            </div>

            <div className="flex w-full items-center gap-3 rounded-2xl border border-primary-20/70 bg-primary-10/60 p-3 text-start">
              <div
                className={cn(
                  'grid size-11 shrink-0 place-items-center rounded-full text-paragraph-lg font-extrabold text-white',
                  joinedGroup ? 'bg-secondary-60' : 'bg-primary-60',
                )}
              >
                {joinedGroup ? (
                  getTitleInitial(joinedGroup.title)
                ) : (
                  <Users className="size-5" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-neutral-90 truncate text-paragraph-sm font-bold">
                  {joinedGroup ? joinedGroup.title : 'لینک دعوت اختصاصی اکیپ'}
                </p>
                <p className="truncate text-caption text-neutral-60">
                  {joinedGroup
                    ? hasRealCreator
                      ? `${formatNumber(joinedGroup.memberCount)} عضو · ساخته‌شده توسط ${creatorName}`
                      : `${formatNumber(joinedGroup.memberCount)} عضو`
                    : 'پس از تأیید رمز، اطلاعات اکیپ نمایش داده می‌شود.'}
                </p>
              </div>
            </div>

            {!isAuthenticated && !joinedGroup ? (
              <div className="mt-1 flex w-full flex-col gap-3 rounded-2xl border border-primary-20 bg-primary-10/40 p-4">
                <p className="text-paragraph-sm text-neutral-70">
                  برای پیوستن به اکیپ با لینک دعوت، ابتدا وارد حساب کاربری خود
                  شوید.
                </p>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Button
                    asChild
                    className="h-11 min-h-11 w-full bg-primary-70 text-button-md font-bold text-white hover:bg-primary-80 sm:flex-1"
                    startIcon={<LogIn className="size-4" />}
                  >
                    <Link
                      to="/login"
                      onClick={() => savePostAuthRedirect(currentJoinPath)}
                    >
                      ورود به حساب
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-11 min-h-11 w-full text-button-md font-bold sm:flex-1"
                    startIcon={<UserPlus className="size-4" />}
                  >
                    <Link
                      to="/signup"
                      onClick={() => savePostAuthRedirect(currentJoinPath)}
                    >
                      ثبت‌نام
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <form
                noValidate
                onSubmit={onSubmit}
                className="mt-1 flex w-full flex-col gap-4"
              >
                <PasswordField
                  label="رمز ورود به اکیپ"
                  fieldSize="lg"
                  disabled={joinMutation.isPending || Boolean(joinedGroup)}
                  error={errors.password?.message}
                  autoComplete="off"
                  {...register('password')}
                />

                <InviteCaptchaField
                  challenge={captchaQuery.data}
                  isLoading={captchaQuery.isLoading}
                  isRefreshing={
                    captchaQuery.isFetching && !captchaQuery.isLoading
                  }
                  isLoadError={captchaQuery.isError}
                  value={captchaValue}
                  onChange={(value) => {
                    setCaptchaValue(value);
                    if (captchaError) setCaptchaError(undefined);
                  }}
                  onRefresh={refreshCaptcha}
                  disabled={joinMutation.isPending || Boolean(joinedGroup)}
                  error={captchaError}
                />

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-danger-30 bg-danger-10 px-3 py-2.5 text-start text-caption font-medium text-danger-60"
                  >
                    <AlertCircle
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <LoadingButton
                  type="submit"
                  size="lg"
                  disabled={
                    Boolean(joinedGroup) ||
                    captchaQuery.isLoading ||
                    captchaQuery.isError
                  }
                  isLoading={joinMutation.isPending}
                  loadingText="در حال ورود به اکیپ…"
                  className="h-11 min-h-11 w-full rounded-xl bg-primary-70 text-button-md font-bold text-white hover:bg-primary-80"
                  endIcon={<Users className="size-4.5" aria-hidden="true" />}
                >
                  ورود به اکیپ
                </LoadingButton>
              </form>
            )}
          </section>
        </main>
      </div>

      <div className="auth-mobile-art" aria-hidden="true" />
    </div>
  );
}
