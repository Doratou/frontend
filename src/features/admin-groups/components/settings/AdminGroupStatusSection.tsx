import { useState } from 'react';
import { Archive } from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { ErrorState } from '@/components/custom/error-state';
import { Button } from '@/components/ui/button';
import { useAdminGroupStatusMutation } from '../../hooks/use-admin-group-settings';
import type { AdminGroupRecord } from '../../types';

export function AdminGroupStatusSection({
  group,
}: {
  group: Pick<AdminGroupRecord, 'id' | 'status' | 'canSettle' | 'canArchive'>;
}) {
  const [pendingStatus, setPendingStatus] = useState<
    'SETTLING' | 'CLOSED' | null
  >(null);
  const isActive = group.status === 'ACTIVE';
  const isSettling = group.status === 'SETTLING';
  const canSettleAction = isActive && group.canSettle;
  const canArchiveAction = group.status !== 'ARCHIVED' && group.canArchive;
  const changeStatus = useAdminGroupStatusMutation(group.id);
  if (!canSettleAction && !canArchiveAction && group.status !== 'ARCHIVED')
    return null;

  return (
    <>
      <section
        aria-labelledby="admin-group-status-heading"
        className="flex min-w-0 flex-col gap-4 rounded-md border border-primary-20 bg-card p-4 sm:p-5"
      >
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-warning-10 text-warning-60">
            <Archive className="size-5" aria-hidden="true" />
          </span>
          <h2
            id="admin-group-status-heading"
            className="text-paragraph-md font-bold text-primary-80"
          >
            {group.status === 'ARCHIVED' ? 'اکیپ آرشیو شده' : 'تسویه و آرشیو'}
          </h2>
        </div>
        <p className="text-paragraph-sm leading-relaxed text-neutral-70">
          {isActive
            ? 'با انتقال به حالت تسویه، مهلت ۷ روزه تسویه شروع می‌شود و در صورت نبود بدهی باز و رسید در انتظار، اکیپ مستقیم آرشیو می‌شود. آرشیو کردن فوری نیز رسیدهای در انتظار را لغو می‌کند.'
            : isSettling
              ? 'با آرشیو کردن اکیپ، رسیدهای در انتظار لغو می‌شوند و تمام بخش‌ها فقط‌خواندنی خواهند شد.'
              : 'این اکیپ بسته و آرشیو شده است و تمام بخش‌های آن فقط‌خواندنی هستند.'}
        </p>
        {(canSettleAction || canArchiveAction) && (
          <div className="flex flex-wrap items-center gap-2 border-t border-primary-20 pt-4">
            {canSettleAction && (
              <Button
                type="button"
                variant="outline"
                tone="accent"
                size="md"
                onClick={() => setPendingStatus('SETTLING')}
              >
                انتقال به حالت تسویه
              </Button>
            )}
            {canArchiveAction && (
              <Button
                type="button"
                variant="outline"
                size="md"
                className="border-danger-30 text-danger-50 hover:border-danger-40 hover:bg-danger-10 active:bg-danger-20"
                onClick={() => setPendingStatus('CLOSED')}
              >
                آرشیو اکیپ
              </Button>
            )}
          </div>
        )}
        {changeStatus.isError && <ErrorState error={changeStatus.error} />}
      </section>
      <ConfirmDialog
        open={pendingStatus !== null}
        onOpenChange={(open) => {
          if (!open && !changeStatus.isPending) setPendingStatus(null);
        }}
        title={
          pendingStatus === 'SETTLING'
            ? 'انتقال به حالت تسویه'
            : 'بستن و آرشیو کردن اکیپ'
        }
        description={
          pendingStatus === 'SETTLING'
            ? 'آیا از انتقال این اکیپ به حالت تسویه مطمئن هستید؟ مهلت ۷ روزه تسویه شروع می‌شود و این تغییر یک‌طرفه است.'
            : 'آیا از بستن و آرشیو کردن این اکیپ مطمئن هستید؟ حتی در صورت وجود بدهی باز، اکیپ آرشیو و رسیدهای در انتظار لغو می‌شوند.'
        }
        tone={pendingStatus === 'CLOSED' ? 'danger' : 'primary'}
        confirmLabel="تأیید و تغییر وضعیت"
        isLoading={changeStatus.isPending}
        onConfirm={() => {
          if (pendingStatus && !changeStatus.isPending)
            changeStatus.mutate(pendingStatus, {
              onSuccess: () => setPendingStatus(null),
            });
        }}
      />
    </>
  );
}
