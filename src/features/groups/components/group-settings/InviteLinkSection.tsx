import { ShareCard } from '@/components/custom/share-card';
import { useEffect, useMemo, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Copy, Link as LinkIcon, Share2, Trash2 } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { LoadingButton } from '@/components/custom/loading-button';
import { NumberField } from '@/components/custom/number-field';
import { PasswordField } from '@/components/custom/password-field';
import { PersianDatePicker } from '@/components/custom/persian-picker';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorMessage } from '@/lib/api/error';
import { dateToApi, inIran } from '@/lib/persian-date';
import { cn } from '@/lib/utils';
import { copyToClipboard } from '@/utils/clipboard';
import { formatNumber } from '@/utils/format';
import { canNativeShare, shareContent } from '@/utils/share';
import {
  getUtf8ByteLength,
  INVITE_PASSWORD_MAX_BYTES,
  INVITE_PASSWORD_MIN_BYTES,
} from '../../constants';
import {
  useDeactivateGroupInviteLink,
  useGroupInviteLinks,
  useSaveGroupInviteLink,
} from '../../hooks/use-group-settings';
import type { GroupInviteLink, GroupSettingsData } from '../../types';
import { useGroupSettingsContext } from './group-settings-context';
import { InlineConfirm } from './GroupSettingsShared';

function createInviteLinkSchema(hasActiveLink: boolean, minUses: number) {
  return z.object({
    password: z
      .string()
      .refine(
        (val) => hasActiveLink || val.length >= INVITE_PASSWORD_MIN_BYTES,
        { message: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' },
      )
      .refine(
        (val) =>
          !hasActiveLink ||
          val.length === 0 ||
          val.length >= INVITE_PASSWORD_MIN_BYTES,
        { message: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' },
      )
      .refine((val) => getUtf8ByteLength(val) <= INVITE_PASSWORD_MAX_BYTES, {
        message: 'رمز عبور بیش از حد مجاز طولانی است.',
      }),
    maxUses: z
      .number()
      .int('تعداد استفاده باید عدد صحیح باشد.')
      .min(minUses, 'حداکثر استفاده نمی‌تواند کمتر از تعداد استفاده فعلی باشد.')
      .nullable(),
    expiryDate: z.string().nullable(),
  });
}

type InviteLinkFormValues = z.infer<ReturnType<typeof createInviteLinkSchema>>;

function LinkForm({
  group,
  activeLink,
  isOwner,
}: {
  group: GroupSettingsData;
  activeLink: GroupInviteLink | null;
  isOwner: boolean;
}) {
  const saveLinkMutation = useSaveGroupInviteLink(group.id);
  const deactivateLinkMutation = useDeactivateGroupInviteLink(group.id);

  const minUses = Math.max(1, activeLink?.usedCount ?? 1);
  const schema = useMemo(
    () => createInviteLinkSchema(Boolean(activeLink), minUses),
    [activeLink, minUses],
  );

  const {
    register,
    control,
    handleSubmit,
    resetField,
    formState: { errors },
  } = useForm<InviteLinkFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      password: '',
      maxUses: activeLink?.maxUses ?? null,
      expiryDate: activeLink?.expiryDate ?? null,
    },
  });

  const [copiedLink, setCopiedLink] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const isClosed = group.status === 'CLOSED';
  const isInactive = group.status !== 'ACTIVE';
  const canEdit = isOwner && !isClosed;
  const minExpiryDate = dateToApi(inIran());

  const handleCopyLink = async () => {
    if (!activeLink?.inviteUrl) return;
    const ok = await copyToClipboard(activeLink.inviteUrl);
    if (!ok) {
      toast.error('کپی لینک انجام نشد');
      return;
    }
    setCopiedLink(true);
    toast.success('لینک دعوت با موفقیت کپی شد');
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedLink(false);
    }, 2500);
  };

  const handleShareLink = async () => {
    if (!activeLink?.inviteUrl) return;
    const result = await shareContent(
      {
        title: `دعوت به اکیپ ${group.title} در دوراتو`,
        text: `با این لینک به اکیپ «${group.title}» در دوراتو بپیوندید:`,
        url: activeLink.inviteUrl,
      },
      activeLink.inviteUrl,
    );
    if (result === 'copied') {
      toast.success('لینک دعوت کپی شد');
    } else if (result === 'failed') {
      toast.error('اشتراک‌گذاری لینک انجام نشد');
    }
  };

  const handleSave = handleSubmit(({ password, maxUses, expiryDate }) => {
    if (!activeLink) {
      saveLinkMutation.mutate(
        { password, maxUses, expiryDate },
        { onSuccess: () => resetField('password') },
      );
      return;
    }

    const maxUsesChanged = maxUses !== activeLink.maxUses;
    const expiryDateChanged = expiryDate !== activeLink.expiryDate;
    const nextMaxUses = maxUsesChanged && maxUses != null ? maxUses : undefined;
    const nextExpiryDate =
      expiryDateChanged && expiryDate ? expiryDate : undefined;

    if (
      nextMaxUses === undefined &&
      nextExpiryDate === undefined &&
      password.length === 0
    ) {
      toast.error(
        maxUsesChanged || expiryDateChanged
          ? 'برای تغییر محدودیت لینک، مقدار جدیدی وارد کنید یا لینک را ابطال کنید'
          : 'تغییری برای ذخیره وجود ندارد',
      );
      return;
    }

    saveLinkMutation.mutate(
      {
        inviteId: activeLink.id,
        password: password.length > 0 ? password : undefined,
        maxUses: nextMaxUses,
        expiryDate: nextExpiryDate,
      },
      { onSuccess: () => resetField('password') },
    );
  });

  return (
    <div className="flex flex-col gap-3">
      {activeLink ? (
        <div className="flex flex-col gap-2 rounded-2xl border border-secondary-20 bg-secondary-10/70 p-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 text-paragraph-sm font-bold text-secondary-80">
              <LinkIcon className="size-4 text-secondary-70" />
              لینک اختصاصی دعوت به اکیپ
            </h4>
            <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-caption font-bold text-secondary-80">
              {activeLink.maxUses !== null
                ? `${formatNumber(activeLink.usedCount)} از ${formatNumber(activeLink.maxUses)} استفاده`
                : `${formatNumber(activeLink.usedCount)} بار استفاده‌شده`}
            </span>
          </div>
          <p className="text-caption text-secondary-70">
            {isInactive
              ? 'عضویت با لینک برای اکیپ غیرفعال ممکن نیست.'
              : 'هر فرد با این لینک و رمز عبور می‌تواند به اکیپ ملحق شود.'}
          </p>
          <div className="mt-1 flex items-center gap-1.5">
            <div className="min-w-0 flex-1">
              <input
                type="text"
                readOnly
                dir="ltr"
                value={activeLink.inviteUrl}
                className="h-9 w-full rounded-xl border border-secondary-30 bg-white px-3 font-mono text-xs text-secondary-80 outline-hidden select-all"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              tone="secondary"
              size="md"
              radius="md"
              disabled={!activeLink.inviteUrl}
              onClick={handleCopyLink}
              className="h-9 shrink-0 rounded-xl border-secondary-30 bg-white px-2.5 text-xs font-medium text-secondary-80 hover:bg-secondary-20/40"
            >
              <span className="grid grid-cols-1">
                <span
                  className={`col-start-1 row-start-1 flex items-center justify-center gap-1 transition-opacity duration-150 ${
                    copiedLink ? 'invisible opacity-0' : 'visible opacity-100'
                  }`}
                >
                  <Copy className="size-3.5 shrink-0" />
                  <span>کپی</span>
                </span>
                <span
                  className={`col-start-1 row-start-1 flex items-center justify-center gap-1 transition-opacity duration-150 ${
                    copiedLink ? 'visible opacity-100' : 'invisible opacity-0'
                  }`}
                >
                  <Check className="size-3.5 shrink-0" />
                  <span>کپی شد</span>
                </span>
              </span>
            </Button>
            {canNativeShare() && (
              <button
                type="button"
                disabled={!activeLink.inviteUrl}
                onClick={() => void handleShareLink()}
                aria-label="اشتراک‌گذاری لینک دعوت"
                title="اشتراک‌گذاری"
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-secondary-30 bg-white text-secondary-80 transition-colors hover:bg-secondary-20/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Share2 className="size-4" />
              </button>
            )}
            {canEdit && (
              <button
                type="button"
                onClick={() => setConfirmDeactivate((prev) => !prev)}
                aria-label="ابطال و غیرفعال کردن لینک"
                title="ابطال لینک"
                className={cn(
                  'grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border transition-colors',
                  confirmDeactivate
                    ? 'border-danger-30 bg-danger-10 text-danger-60'
                    : 'border-danger-20 bg-white text-danger-50 hover:border-danger-30 hover:bg-danger-10',
                )}
              >
                <Trash2 className="size-4" />
              </button>
            )}
          </div>

          {!isInactive && activeLink.inviteUrl && (
            <ShareCard
              key={activeLink.inviteUrl}
              title="دعوت به اکیپ"
              lines={[group.title]}
              url={activeLink.inviteUrl}
            />
          )}
          {canEdit && confirmDeactivate && (
            <div className="mt-1.5 flex items-center justify-end border-t border-secondary-20/70 pt-2">
              <InlineConfirm
                prompt="لینک فعلی غیرفعال شود؟"
                confirmLabel="تأیید ابطال"
                loadingLabel="در حال ابطال…"
                cancelAriaLabel="لغو ابطال لینک"
                isLoading={deactivateLinkMutation.isPending}
                tone="danger"
                size="compact"
                onConfirm={() =>
                  deactivateLinkMutation.mutate(activeLink.id, {
                    onSuccess: () => setConfirmDeactivate(false),
                  })
                }
                onCancel={() => setConfirmDeactivate(false)}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-1.5 rounded-2xl border border-neutral-20 bg-neutral-10/60 p-4">
          <h4 className="flex items-center gap-1.5 text-paragraph-sm font-bold text-primary-80">
            <LinkIcon className="size-4 text-secondary-70" />
            لینک دعوت فعالی وجود ندارد
          </h4>
          <p className="text-caption text-neutral-60">
            {canEdit
              ? 'برای ساخت لینک دعوت جدید، یک رمز عبور حداقل ۸ کاراکتری تعیین و ذخیره کنید.'
              : 'مالک اکیپ هنوز لینک دعوت فعالی ایجاد نکرده است.'}
          </p>
        </div>
      )}

      {isOwner && (
        <form
          noValidate
          onSubmit={handleSave}
          className="flex flex-col gap-5 rounded-2xl border border-neutral-20 bg-neutral-10/40 p-4"
        >
          <PasswordField
            label={activeLink ? 'رمز عبور جدید (اختیاری)' : 'رمز عبور لینک'}
            placeholder="••••••••"
            description="حداقل ۸ کاراکتر"
            error={errors.password?.message}
            fieldSize="lg"
            disabled={!canEdit}
            {...register('password')}
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Controller
              control={control}
              name="maxUses"
              render={({ field }) => (
                <NumberField
                  label="حداکثر استفاده"
                  fieldSize="lg"
                  value={field.value ?? undefined}
                  error={errors.maxUses?.message}
                  disabled={!canEdit}
                  onValueChange={(val: number | null) => field.onChange(val)}
                  min={minUses}
                  step={1}
                />
              )}
            />
            <Controller
              control={control}
              name="expiryDate"
              render={({ field }) => (
                <PersianDatePicker
                  label="تاریخ ابطال"
                  fieldSize="lg"
                  value={field.value}
                  error={errors.expiryDate?.message}
                  min={minExpiryDate}
                  disabled={!canEdit}
                  onValueChange={(val: string | null) => field.onChange(val)}
                />
              )}
            />
          </div>

          <div className="flex justify-end pt-1">
            <LoadingButton
              type="submit"
              tone="secondary"
              size="md"
              radius="md"
              disabled={!canEdit}
              isLoading={saveLinkMutation.isPending}
              loadingText="در حال ذخیره…"
              className="h-9 rounded-xl px-4 text-xs font-bold"
            >
              {activeLink ? 'ذخیره تغییرات لینک' : 'ساخت لینک دعوت'}
            </LoadingButton>
          </div>
        </form>
      )}
    </div>
  );
}

export function InviteLinkSection() {
  const { group, isOwner } = useGroupSettingsContext();
  const {
    data: links,
    isLoading,
    isError,
    error,
    refetch,
  } = useGroupInviteLinks(group.id, true);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner className="size-6 text-secondary-70" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <p className="text-paragraph-sm text-danger-50">
          {getApiErrorMessage(error, {
            fallback: 'دریافت لینک‌های دعوت انجام نشد.',
          })}
        </p>
        <Button
          type="button"
          variant="outline"
          tone="secondary"
          size="md"
          onClick={() => void refetch()}
        >
          تلاش مجدد
        </Button>
      </div>
    );
  }

  const activeLink =
    links?.find((link) => link.isActive && Boolean(link.token)) ?? null;

  return (
    <LinkForm
      key={`${activeLink?.id ?? 'new'}-${activeLink?.maxUses ?? 'none'}-${activeLink?.expiryDate ?? 'none'}`}
      group={group}
      activeLink={activeLink}
      isOwner={isOwner}
    />
  );
}
