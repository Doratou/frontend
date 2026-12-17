import { useState, type ReactNode } from 'react';
import { Archive, LogOut, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  useChangeGroupStatus,
  useDeleteGroup,
  useLeaveGroup,
} from '../../hooks/use-group-settings';
import { useGroupSettingsContext } from './group-settings-context';
import { InlineConfirm } from './GroupSettingsShared';

interface DangerConfirmConfig {
  prompt: string;
  confirmLabel: string;
  loadingLabel: string;
  cancelAriaLabel: string;
}

function useExitOnSuccess() {
  const { close, exitGroup } = useGroupSettingsContext();
  return (resetConfirm: () => void) => ({
    onSuccess: () => {
      resetConfirm();
      close();
      exitGroup?.();
    },
  });
}

function DangerConfirmCard({
  icon,
  title,
  description,
  triggerLabel,
  confirm,
  showAction,
  isLoading,
  onConfirm,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  triggerLabel: string;
  confirm: DangerConfirmConfig;
  showAction: boolean;
  isLoading: boolean;
  onConfirm: (resetConfirm: () => void) => void;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <article className="flex flex-col gap-2 rounded-2xl border border-danger-20 bg-danger-10 p-4 text-danger-50">
      <h4 className="flex items-center gap-1.5 text-paragraph-sm font-bold">
        {icon}
        {title}
      </h4>
      <p className="text-caption leading-relaxed text-danger-50">
        {description}
      </p>
      {showAction && (
        <div className="mt-2 flex items-center">
          {!confirming ? (
            <Button
              type="button"
              size="md"
              radius="lg"
              onClick={() => setConfirming(true)}
              className="bg-danger-40 text-white hover:bg-danger-50 active:bg-danger-60"
            >
              {triggerLabel}
            </Button>
          ) : (
            <InlineConfirm
              prompt={confirm.prompt}
              confirmLabel={confirm.confirmLabel}
              loadingLabel={confirm.loadingLabel}
              cancelAriaLabel={confirm.cancelAriaLabel}
              isLoading={isLoading}
              onConfirm={() => onConfirm(() => setConfirming(false))}
              onCancel={() => setConfirming(false)}
            />
          )}
        </div>
      )}
    </article>
  );
}

function MemberDangerZone() {
  const { group } = useGroupSettingsContext();
  const leaveMutation = useLeaveGroup(group.id);
  const exitOnSuccess = useExitOnSuccess();
  const isClosed = group.status === 'CLOSED';

  return (
    <div className="flex flex-col gap-4">
      <DangerConfirmCard
        icon={<LogOut className="size-4.5 text-danger-40" />}
        title="خروج از اکیپ"
        description={
          isClosed
            ? 'این اکیپ بسته شده و امکان خروج از آن وجود ندارد.'
            : 'با خروج از اکیپ، دسترسی شما به این اکیپ قطع می‌شود و تسویه‌های ورودی در انتظار شما لغو خواهند شد.'
        }
        triggerLabel="خروج از اکیپ"
        confirm={{
          prompt: 'آیا از خروج مطمئنید؟',
          confirmLabel: 'تأیید خروج',
          loadingLabel: 'در حال خروج…',
          cancelAriaLabel: 'لغو خروج از اکیپ',
        }}
        showAction={!isClosed}
        isLoading={leaveMutation.isPending}
        onConfirm={(resetConfirm) =>
          leaveMutation.mutate(undefined, exitOnSuccess(resetConfirm))
        }
      />
    </div>
  );
}

function OwnerDangerZone() {
  const { group } = useGroupSettingsContext();
  const changeStatusMutation = useChangeGroupStatus(group.id);
  const deleteMutation = useDeleteGroup(group.id);
  const exitOnSuccess = useExitOnSuccess();
  const [confirmingTransition, setConfirmingTransition] = useState(false);
  const isActive = group.status === 'ACTIVE';
  const isSettling = group.status === 'SETTLING';
  const isClosed = group.status === 'CLOSED';
  const nextStatus: 'SETTLING' | 'CLOSED' | null = isActive
    ? 'SETTLING'
    : isSettling
      ? 'CLOSED'
      : null;

  const statusCardTitle = isActive
    ? 'تغییر وضعیت به «در حال تسویه»'
    : isSettling
      ? 'بستن و آرشیو کردن اکیپ'
      : 'وضعیت اکیپ: بسته‌شده';

  const statusCardDescription = isActive
    ? 'با ورود اکیپ به حالت «در حال تسویه»، ثبت هزینه، نظرسنجی و قرعه‌کشی جدید غیرفعال می‌شود؛ تسویه‌حساب‌ها و مرور تاریخچه همچنان در دسترس می‌مانند. اگر بدهی بازی وجود نداشته باشد، اکیپ مستقیم بسته و آرشیو می‌شود. این تغییر یک‌طرفه است.'
    : isSettling
      ? 'این اکیپ در حال تسویه است. با بستن اکیپ، تمام بخش‌ها و تسویه‌حساب‌ها قفل و فقط‌خواندنی می‌شوند. در صورت وجود پرداخت در انتظار تأیید، ابتدا آن را تعیین تکلیف کنید. این تغییر یک‌طرفه است.'
      : 'این اکیپ بسته و آرشیو شده است و تمام بخش‌های آن در حالت فقط‌خواندنی قرار دارند.';

  const transitionTriggerLabel = isActive
    ? 'ورود به حالت تسویه'
    : 'بستن و آرشیو کردن اکیپ';

  const transitionPrompt = isActive
    ? 'آیا از ورود به حالت تسویه مطمئنید؟'
    : 'آیا از بستن و آرشیو کردن اکیپ مطمئنید؟';

  return (
    <div className="flex flex-col gap-4">
      <article className="flex flex-col gap-2.5 rounded-2xl border border-accent-30 bg-accent-10 p-4 text-accent-80">
        <h4 className="flex items-center gap-1.5 text-paragraph-sm font-bold">
          <Archive className="size-4.5 text-accent-70" />
          {statusCardTitle}
        </h4>
        <p className="text-caption leading-relaxed">{statusCardDescription}</p>
        {nextStatus && (
          <div className="mt-1 flex items-center">
            {!confirmingTransition ? (
              <Button
                type="button"
                variant="outline"
                tone="accent"
                size="md"
                radius="lg"
                onClick={() => setConfirmingTransition(true)}
              >
                {transitionTriggerLabel}
              </Button>
            ) : (
              <InlineConfirm
                prompt={transitionPrompt}
                confirmLabel="تأیید و تغییر وضعیت"
                loadingLabel="در حال اعمال…"
                cancelAriaLabel="لغو تغییر وضعیت اکیپ"
                isLoading={changeStatusMutation.isPending}
                onConfirm={() =>
                  changeStatusMutation.mutate(nextStatus, {
                    onSuccess: () => setConfirmingTransition(false),
                  })
                }
                onCancel={() => setConfirmingTransition(false)}
              />
            )}
          </div>
        )}
      </article>

      <DangerConfirmCard
        icon={<Trash2 className="size-4.5 text-danger-40" />}
        title="حذف کامل اکیپ"
        description={
          isClosed
            ? 'اکیپ بسته‌شده قابل حذف نیست.'
            : 'این اقدام قابل بازگشت نیست. اکیپ‌هایی که سابقه تسویه دارند قابل حذف نیستند.'
        }
        triggerLabel="حذف دائم اکیپ"
        confirm={{
          prompt: 'آیا از حذف دائم مطمئنید؟',
          confirmLabel: 'حذف دائم',
          loadingLabel: 'در حال حذف…',
          cancelAriaLabel: 'لغو حذف اکیپ',
        }}
        showAction={!isClosed}
        isLoading={deleteMutation.isPending}
        onConfirm={(resetConfirm) =>
          deleteMutation.mutate(undefined, exitOnSuccess(resetConfirm))
        }
      />
    </div>
  );
}

export function DangerZoneSection() {
  const { isOwner } = useGroupSettingsContext();
  return isOwner ? <OwnerDangerZone /> : <MemberDangerZone />;
}
