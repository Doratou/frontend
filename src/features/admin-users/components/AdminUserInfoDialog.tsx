import { useState, type CSSProperties } from 'react';
import { ConfirmDialog, ErrorState, LockedField } from './admin-users-ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Ban,
  Camera,
  Check,
  Coins,
  Copy,
  Send,
  Trash2,
  TriangleAlert,
  User,
} from 'lucide-react';
import { CountUp } from '@/components/custom/count-up';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { toast } from '@/components/custom/toast';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { resolveApiErrorMessage } from '@/lib/api/error';
import { formatPersianLongDate } from '@/lib/persian-date';
import { cn } from '@/lib/utils';
import { copyToClipboard } from '@/utils/clipboard';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { getAdminUserAvatar, ADMIN_USERS_QUERY_KEY } from '../api/admin-users-api';
import {
  getUserDetails,
  getUserWalletValue,
  setUserBlocked,
  updateUser,
  uploadUserAvatar,
} from '../api/admin-user-details-api';

const CARD = 'rounded-2xl border border-primary-20 p-4';
const monthYear = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  month: 'long',
  year: 'numeric',
});

// Position in the dialog, read by the shared dorato-enter class.
const enterIndex = (index: number) =>
  ({ '--enter-index': index }) as CSSProperties;

const showError = (error: unknown) =>
  toast.error('عملیات انجام نشد', {
    description: resolveApiErrorMessage(error, {
      messages: {
        CANNOT_BLOCK_OWN_ACCOUNT: 'نمی‌توانید حساب خودتان را مسدود کنید.',
      },
    }),
  });

export function AdminUserInfoDialog({
  userId,
  onClose,
}: {
  userId: number;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState<string | null>(null);
  // undefined: unchanged, id 0: remove the current photo.
  const [photo, setPhoto] = useState<{ id: number; url?: string }>();
  const [confirming, setConfirming] = useState(false);

  const key = [...ADMIN_USERS_QUERY_KEY, 'details', userId];
  const details = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => getUserDetails(userId, signal),
    retry: false,
  });
  const wallet = useQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, 'wallet', userId],
    queryFn: ({ signal }) => getUserWalletValue(userId, signal),
    retry: false,
  });
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });

  const user = details.data;
  const blocked = user?.status === 'INACTIVE';
  const trimmed = name?.trim();
  const nameChanged = trimmed !== undefined && trimmed !== user?.name;
  const nameError =
    trimmed === undefined
      ? undefined
      : trimmed.length === 0
        ? 'نام و نام خانوادگی نمی‌تواند خالی باشد.'
        : trimmed.length < 2 || trimmed.length > 100
          ? 'نام باید بین ۲ تا ۱۰۰ نویسه باشد.'
          : undefined;
  const changes = Number(nameChanged) + Number(photo !== undefined);
  const reset = () => {
    setName(null);
    setPhoto(undefined);
  };

  const upload = useMutation({
    mutationFn: (file: File) => uploadUserAvatar(userId, file),
    onSuccess: (data) => setPhoto({ id: data.id, url: data.access_url }),
    onError: showError,
  });
  const save = useMutation({
    mutationFn: () =>
      updateUser(userId, {
        name: nameChanged ? trimmed : undefined,
        avatar_attachment_id: photo?.id,
      }),
    onSuccess: async () => {
      await refresh();
      reset();
      toast.success('تغییرات ذخیره شد');
    },
    onError: showError,
  });
  const block = useMutation({
    mutationFn: () => setUserBlocked(userId, !blocked),
    onSuccess: async () => {
      await refresh();
      setConfirming(false);
    },
    onError: showError,
  });

  const avatar = user
    ? photo
      ? { avatarUrl: photo.url }
      : getAdminUserAvatar({ ...user, group_count: 0 })
    : {};
  const phone = user?.phone
    ? toPersianDigits(
        user.phone
          .replace(/^\+98/, '0')
          .replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3'),
      )
    : null;
  const card = user?.card_number
    ? toPersianDigits(user.card_number.replace(/(\d{4})(?=\d)/g, '$1 '))
    : null;
  const copyCard = async () => {
    if (await copyToClipboard(user?.card_number ?? '')) {
      toast.success('شماره کارت کپی شد');
    } else {
      toast.error('کپی انجام نشد');
    }
  };
  const verified = (flag?: boolean | null) =>
    flag ? (
      <span className="rounded-lg border border-success-50 bg-success-10 px-2 text-caption text-success-50">
        تأیید شده
      </span>
    ) : undefined;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-sm:h-dvh max-sm:max-h-dvh max-sm:w-full max-sm:max-w-none max-sm:rounded-none">
        <DialogTitleBar
          tone="primary"
          icon={<User className="size-6" />}
          title="اطلاعات کاربر"
          description="مشاهده و ویرایش حساب کاربر"
          onClose={onClose}
        />
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
          {details.isError ? (
            <ErrorState
              error={details.error}
              onRetry={() => void details.refetch()}
            />
          ) : !user ? (
            <div role="status" className="flex flex-col gap-4">
              <span className="sr-only">در حال دریافت اطلاعات…</span>
              {['h-36', 'h-72', 'h-20'].map((height) => (
                <Skeleton
                  key={height}
                  className={cn('shrink-0 rounded-2xl bg-primary-20/45', height)}
                />
              ))}
            </div>
          ) : (
            <>
              {blocked && (
                <div className="dorato-enter flex flex-wrap items-center gap-3 rounded-2xl border border-danger-20 bg-danger-10 p-4 text-danger-60">
                  <TriangleAlert
                    className="dorato-success-pop size-6"
                    aria-hidden="true"
                  />
                  <div className="flex flex-1 flex-col gap-1 sm:flex-row sm:justify-between">
                    <strong>این کاربر مسدود است</strong>
                    <span className="text-caption text-neutral-60">
                      {user.blocked_at &&
                        `${formatPersianLongDate(user.blocked_at)} · `}
                      توسط ادمین
                    </span>
                  </div>
                </div>
              )}

              <section
                className={cn(
                  CARD,
                  'dorato-enter flex flex-col items-center gap-3 bg-primary-10 sm:flex-row',
                )}
              >
                <div className="relative">
                  <UserAvatar
                    name={user.name}
                    seed={String(user.id)}
                    {...avatar}
                    className={cn('size-24', blocked && 'opacity-55')}
                  />
                  <label className="absolute end-0 bottom-0 grid size-8 cursor-pointer place-items-center rounded-full bg-primary-60 text-white">
                    <Camera className="size-4" aria-hidden="true" />
                    <input
                      type="file"
                      accept="image/*"
                      aria-label="انتخاب عکس جدید"
                      className="sr-only"
                      disabled={upload.isPending}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = '';
                        if (!file) return;
                        if (file.size > 5 * 1024 * 1024) {
                          toast.error('حجم عکس بیشتر از ۵ مگابایت است');
                          return;
                        }
                        upload.mutate(file);
                      }}
                    />
                  </label>
                </div>
                <div className="flex flex-1 flex-col items-center gap-1 sm:items-start">
                  <h3 className="text-heading-5 text-primary-80">
                    {user.name}
                  </h3>
                  <div className="flex gap-2 text-caption font-bold">
                    <span className="rounded-lg border border-primary-60 px-4 py-1 text-primary-60">
                      {user.system_role === 'ADMIN' ? 'ادمین' : 'کاربر'}
                    </span>
                    <span
                      className={cn(
                        'rounded-lg border px-4 py-1',
                        blocked
                          ? 'border-danger-40 bg-danger-10 text-danger-40'
                          : 'border-success-50 bg-success-10 text-success-50',
                      )}
                    >
                      {blocked ? 'مسدود' : 'فعال'}
                    </span>
                  </div>
                  <p className="text-caption text-neutral-60">
                    عضو از {monthYear.format(new Date(user.created_at))}
                  </p>
                  {upload.isPending && (
                    <p role="status" className="text-caption">
                      در حال بارگذاری عکس…
                    </p>
                  )}
                  {photo && (
                    <p className="text-caption text-accent-70">
                      {photo.id ? 'عکس جدید' : 'حذف عکس'} ذخیره‌نشده
                    </p>
                  )}
                </div>
                <Button
                  variant="outline"
                  className="max-sm:w-full"
                  endIcon={<Trash2 className="size-4" />}
                  disabled={
                    upload.isPending ||
                    (photo ? photo.id === 0 : !user.avatar_attachment_id)
                  }
                  onClick={() =>
                    setPhoto(
                      user.avatar_attachment_id ? { id: 0 } : undefined,
                    )
                  }
                >
                  حذف عکس
                </Button>
              </section>

              <section
                className={cn(CARD, 'dorato-enter grid gap-4 sm:grid-cols-2')}
                style={enterIndex(1)}
              >
                <header className="sm:col-span-2">
                  <h3 className="font-bold text-primary-80">اطلاعات شخصی</h3>
                  <p className="text-caption leading-6 text-neutral-60">
                    فقط نام کاربر قابل ویرایش است؛ پس از تغییر، دکمه‌ی ذخیره
                    پایین صفحه فعال می‌شود.
                  </p>
                </header>
                <div>
                  <TextField
                    containerClassName={
                      nameChanged && !nameError
                        ? '[--field-border:var(--color-accent-50)]!'
                        : undefined
                    }
                    label="نام و نام خانوادگی"
                    value={name ?? user.name}
                    onChange={(event) => setName(event.target.value)}
                    error={nameError}
                    startAdornment={<User />}
                  />
                  {nameChanged && !nameError && (
                    <p className="mt-1 text-caption text-accent-70">
                      ● ویرایش‌شده
                    </p>
                  )}
                </div>
                <LockedField
                  label="نقش"
                  value={user.system_role === 'ADMIN' ? 'ادمین' : 'کاربر'}
                />
                <LockedField
                  label="شماره تلفن"
                  value={phone}
                  badge={verified(user.is_phone_verified)}
                />
                <LockedField
                  label="ایمیل"
                  value={user.email}
                  badge={verified(user.is_email_verified)}
                />
                <p className="text-caption text-neutral-60 sm:col-span-2">
                  تلفن، ایمیل و شماره کارت را فقط خود کاربر می‌تواند تغییر دهد.
                </p>
                {/* The copy button keeps its own width; the field takes the rest. */}
                <div className="flex gap-3 max-sm:flex-col sm:col-span-2 sm:items-end">
                <div className="min-w-0 flex-1">
                  <LockedField
                    label="شماره کارت"
                    value={card}
                    // Phones get an icon inside the field instead of a separate button.
                    badge={
                      card ? (
                        <button
                          type="button"
                          aria-label="کپی شماره کارت"
                          onClick={copyCard}
                          className="-me-1.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-primary-70 active:bg-primary-10 sm:hidden"
                        >
                          <Copy className="size-4" aria-hidden="true" />
                        </button>
                      ) : undefined
                    }
                  />
                </div>
                <Button
                  variant="outline"
                  size="lg"
                  // The legend adds height above the field, so align to its box.
                  className="max-sm:hidden sm:mb-1 sm:h-9 sm:min-h-0 sm:px-3"
                  disabled={!user.card_number}
                  endIcon={<Copy className="size-4" />}
                  onClick={copyCard}
                >
                  کپی
                </Button>
                </div>
              </section>

              <div className="grid gap-4 sm:grid-cols-2">
                <section
                  className={cn(
                    CARD,
                    'dorato-enter flex items-center gap-3 border-accent-30 bg-accent-10',
                  )}
                  style={enterIndex(2)}
                >
                  <span className="grid size-11 place-items-center rounded-xl border border-accent-30 bg-white text-accent-80">
                    <Coins className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-caption text-neutral-60">موجودی توکن</p>
                    <strong className="text-primary-80">
                      <CountUp value={user.wallet} /> توکن
                    </strong>
                    {wallet.data?.estimated_value_toman != null && (
                      <p className="text-caption text-neutral-60">
                        معادل{' '}
                        <CountUp value={wallet.data.estimated_value_toman} />{' '}
                        تومان
                      </p>
                    )}
                  </div>
                </section>
                <section
                  className={cn(
                    CARD,
                    'dorato-enter flex items-center gap-3 bg-primary-10',
                  )}
                  style={enterIndex(3)}
                >
                  <span className="grid size-11 place-items-center rounded-xl border border-primary-20 bg-white text-primary-70">
                    <Send className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex-1">
                    <p className="text-caption text-neutral-60">اتصال تلگرام</p>
                    <strong className="text-primary-80">ربات دوراتو</strong>
                  </div>
                  <span
                    className={cn(
                      'rounded-lg border px-4 py-1.5 text-caption font-bold',
                      user.telegram_connected
                        ? 'border-success-50 bg-success-10 text-success-50'
                        : 'border-neutral-30 text-neutral-60',
                    )}
                  >
                    {user.telegram_connected ? 'متصل' : 'متصل نیست'}
                  </span>
                </section>
              </div>

              <section
                className={cn(
                  CARD,
                  'dorato-enter flex flex-col gap-3 border-danger-20 sm:flex-row sm:items-center',
                )}
                style={enterIndex(4)}
              >
                <div className="flex-1">
                  <h3 className="font-bold text-danger-60">
                    {blocked ? 'رفع مسدودی' : 'مسدودسازی کاربر'}
                  </h3>
                  <p className="text-caption text-neutral-60">
                    {blocked
                      ? 'کاربر دوباره می‌تواند وارد حساب خود شود.'
                      : 'کاربر نمی‌تواند وارد حساب شود؛ اکیپ‌هایش فعال می‌مانند.'}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="lg"
                  className={cn(!blocked && 'border-danger-50 text-danger-50')}
                  endIcon={blocked ? <Check /> : <Ban />}
                  onClick={() => setConfirming(true)}
                >
                  {blocked ? 'رفع مسدودی' : 'مسدود کردن'}
                </Button>
              </section>
            </>
          )}
        </div>

        {changes > 0 && (
          <footer className="dorato-enter flex flex-wrap items-center gap-3 border-t border-primary-20 p-4">
            <LoadingButton
              size="lg"
              className="max-sm:flex-1"
              isLoading={save.isPending}
              disabled={Boolean(nameError) || upload.isPending}
              onClick={() => save.mutate()}
            >
              ذخیره‌ی تغییرات
            </LoadingButton>
            <Button size="lg" variant="outline" onClick={reset}>
              انصراف
            </Button>
            <span
              className={cn(
                'text-caption max-sm:order-first max-sm:w-full max-sm:text-center sm:ms-auto',
                nameError ? 'text-danger-60' : 'text-accent-70',
              )}
            >
              ● {nameError
                ? '۱ مورد نیاز به اصلاح دارد'
                : `${formatNumber(changes)} تغییر ذخیره‌نشده`}
            </span>
          </footer>
        )}

        {user && (
          <ConfirmDialog
            open={confirming}
            onOpenChange={setConfirming}
            title={
              blocked
                ? `رفع مسدودی ${user.name}؟`
                : `مسدود کردن ${user.name}؟`
            }
            description={
              <>
                {blocked
                  ? 'کاربر دوباره می‌تواند وارد حساب خود شود.'
                  : 'کاربر نمی‌تواند وارد حساب شود و اکیپ‌هایش فعال می‌مانند. بعداً می‌توانی مسدودی را رفع کنی.'}
                <span className="mt-3 flex items-center gap-3 rounded-2xl border border-primary-20 bg-primary-10 p-3">
                  <UserAvatar
                    name={user.name}
                    seed={String(user.id)}
                    size="lg"
                    {...getAdminUserAvatar({ ...user, group_count: 0 })}
                  />
                  <span className="flex-1">
                    <strong className="block text-primary-80">
                      {user.name}
                    </strong>
                    {/* Email sign-ups have no phone, so fall back to the email. */}
                    <bdi dir={phone || user.email ? 'ltr' : 'rtl'}>
                      {phone || user.email || 'شماره تلفن ثبت نشده'}
                    </bdi>
                  </span>
                  <span
                    className={cn(
                      'rounded-lg border px-3 py-1 text-caption font-bold',
                      blocked
                        ? 'border-danger-40 bg-danger-10 text-danger-40'
                        : 'border-success-50 bg-success-10 text-success-50',
                    )}
                  >
                    {blocked ? 'مسدود' : 'فعال'}
                  </span>
                </span>
              </>
            }
            confirmLabel={blocked ? 'رفع مسدودی' : 'مسدود کردن'}
            tone={blocked ? 'primary' : 'danger'}
            isLoading={block.isPending}
            onConfirm={() => block.mutate()}
            // Bottom sheet on phones, matching the mobile design.
            contentClassName="max-sm:top-auto max-sm:bottom-0 max-sm:w-full max-sm:max-w-none max-sm:translate-y-0 max-sm:rounded-t-3xl max-sm:rounded-b-none max-sm:before:mx-auto max-sm:before:mt-3 max-sm:before:h-1 max-sm:before:w-11 max-sm:before:shrink-0 max-sm:before:rounded-full max-sm:before:bg-primary-20"
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
