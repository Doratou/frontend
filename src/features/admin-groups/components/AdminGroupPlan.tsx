import { Crown } from 'lucide-react';
import { ErrorState } from '@/components/custom/error-state';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import { PageLoading } from '@/components/custom/page-loading';
import { formatPersianLongDate } from '@/lib/persian-date';
import { formatNumber } from '@/utils/format';
import { useAdminGroupPlan } from '../hooks/use-admin-group-plan';
import type { AdminGroupRecord } from '../types';

const MIB = 1024 * 1024;

export function AdminGroupPlan({
  groupId,
  groupPlan,
}: {
  groupId: string;
  groupPlan: AdminGroupRecord['plan'];
}) {
  const plan = useAdminGroupPlan(groupId);
  const data = plan.data;
  const formatMb = (bytes: number) => `${formatNumber(bytes / MIB)} مگابایت`;
  return (
    <div className="flex flex-col gap-3 p-4 md:p-0">
      <GroupPageHeader
        title="وضعیت اشتراک اکیپ"
        logo={<Crown className="size-5" />}
      />
      {plan.isError ? (
        <ErrorState error={plan.error} onRetry={() => void plan.refetch()} />
      ) : plan.isPending || !data ? (
        <PageLoading />
      ) : (
        <dl className="grid gap-4 rounded-3xl border border-secondary-20 p-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-caption text-neutral-60">نوع اشتراک</dt>
            <dd className="font-bold">
              {(data.plan ?? groupPlan) === 'PREMIUM' ? 'پریمیوم' : 'عادی'}
            </dd>
          </div>
          {data.premium_started_at && (
            <div>
              <dt className="text-caption text-neutral-60">شروع پریمیوم</dt>
              <dd className="font-bold">
                {formatPersianLongDate(data.premium_started_at)}
              </dd>
            </div>
          )}
          {data.premium_until && (
            <div>
              <dt className="text-caption text-neutral-60">پایان پریمیوم</dt>
              <dd className="font-bold">
                {formatPersianLongDate(data.premium_until)}
              </dd>
            </div>
          )}
          {data.premium_total_days != null && data.premium_total_days > 0 && (
            <div>
              <dt className="text-caption text-neutral-60">مدت اشتراک</dt>
              <dd className="font-bold">
                {formatNumber(data.premium_remaining_days)} از{' '}
                {formatNumber(data.premium_total_days)} روز باقی‌مانده
              </dd>
            </div>
          )}
          {data.settlement_deadline_at && (
            <div>
              <dt className="text-caption text-neutral-60">مهلت تسویه</dt>
              <dd className="font-bold">
                {formatPersianLongDate(data.settlement_deadline_at)}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-caption text-neutral-60">اعضای فعال / ظرفیت</dt>
            <dd className="font-bold">
              {data.active_members != null
                ? `${formatNumber(data.active_members)} از ${formatNumber(data.member_limit)} نفر`
                : `${formatNumber(data.member_limit)} نفر`}
            </dd>
          </div>
          <div>
            <dt className="text-caption text-neutral-60">فضای اکیپ</dt>
            <dd className="font-bold">
              {formatMb(data.storage_used_bytes)} از{' '}
              {formatMb(data.storage_limit_bytes)}
            </dd>
            {(data.storage_base_bytes != null ||
              data.storage_purchased_bytes != null) && (
              <dd className="text-caption text-neutral-60">
                پایه: {formatMb(data.storage_base_bytes ?? 0)} · خریداری‌شده:{' '}
                {formatMb(data.storage_purchased_bytes ?? 0)}
              </dd>
            )}
          </div>
          {(data.settlement_receipt_limit_bytes != null ||
            data.settlement_receipt_used_bytes != null) && (
            <div>
              <dt className="text-caption text-neutral-60">
                فضای رسیدهای تسویه
              </dt>
              <dd className="font-bold">
                {(data.settlement_receipt_limit_bytes ?? 0) === 0 &&
                (data.settlement_receipt_used_bytes ?? 0) === 0
                  ? 'فعال نیست'
                  : `${formatMb(data.settlement_receipt_used_bytes ?? 0)} از ${formatMb(data.settlement_receipt_limit_bytes ?? 0)}`}
              </dd>
            </div>
          )}
          {(data.hamyar_uses_total != null ||
            data.hamyar_uses_remaining != null) && (
            <div>
              <dt className="text-caption text-neutral-60">سهمیه همیار</dt>
              <dd className="font-bold">
                {(data.hamyar_uses_total ?? 0) === 0 &&
                (data.hamyar_uses_remaining ?? 0) === 0
                  ? 'فعال نیست'
                  : `${formatNumber(data.hamyar_uses_remaining ?? 0)} از ${formatNumber(data.hamyar_uses_total ?? 0)} استفاده باقی‌مانده`}
              </dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
