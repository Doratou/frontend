import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import {
  Archive,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Crown,
  Users,
  Wallet,
} from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Button } from '@/components/ui/button';
import { useBatchAttachmentUrlsQuery } from '@/hooks/use-batch-attachment-urls';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { adminGroupPlanOptions } from '../hooks/use-admin-group-plan';
import type { AdminGroupRecord, AdminGroupStatus } from '../types';
import { AdminGroupCover } from './AdminGroupCover';
import { AdminGroupStorage } from './AdminGroupStorage';

function AdminGroupStatusChip({ status }: { status: AdminGroupStatus }) {
  if (status === 'SETTLING') {
    return (
      <span className="inline-flex h-6.5 items-center gap-1.5 rounded-full bg-info-10 px-2.5 text-caption font-semibold whitespace-nowrap text-info-50">
        <Wallet className="size-3.5 shrink-0 text-info-50" aria-hidden="true" />
        <span>در حال تسویه</span>
      </span>
    );
  }

  if (status === 'ARCHIVED') {
    return (
      <span className="inline-flex h-6.5 items-center gap-1.5 rounded-full bg-primary-10 px-2.5 text-caption font-semibold whitespace-nowrap text-primary-70">
        <Archive
          className="size-3.5 shrink-0 text-primary-60"
          aria-hidden="true"
        />
        <span>آرشیو</span>
      </span>
    );
  }

  return (
    <span className="inline-flex h-6.5 items-center gap-1.5 rounded-full bg-[#e8f8ee] px-2.5 text-caption font-semibold whitespace-nowrap text-[#16794c]">
      <span
        className="size-2 shrink-0 rounded-full bg-[#22a963]"
        aria-hidden="true"
      />
      <span>فعال</span>
    </span>
  );
}

export interface AdminGroupsTableProps {
  groups: AdminGroupRecord[];
  page: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (nextPage: number) => void;
  onEnterGroup: (group: AdminGroupRecord) => void;
}

interface AdminGroupRow extends AdminGroupRecord {
  storage: {
    limitBytes?: number;
    usedBytes?: number;
    isPending: boolean;
  };
}

interface GroupRowsProps {
  groups: AdminGroupRow[];
  onEnterGroup: AdminGroupsTableProps['onEnterGroup'];
}

export function AdminGroupsTable({
  groups,
  page,
  pageSize,
  totalCount,
  onPageChange,
  onEnterGroup,
}: AdminGroupsTableProps) {
  'use memo';

  const missingAvatarIds = useMemo(
    () =>
      groups.map((group) =>
        group.ownerAvatarUrl ? undefined : group.ownerAvatarAttachmentId,
      ),
    [groups],
  );
  const avatars = useBatchAttachmentUrlsQuery(missingAvatarIds);
  const plans = useQueries({
    queries: groups.map((group) => adminGroupPlanOptions(group.id)),
  });
  const rows = groups.map((group, index): AdminGroupRow => {
    const plan = plans[index];
    const needsAvatar = !group.ownerAvatarUrl && group.ownerAvatarAttachmentId;

    return {
      ...group,
      ownerAvatarUrl: needsAvatar
        ? avatars.data?.get(needsAvatar)
        : group.ownerAvatarUrl,
      ownerAvatarFallbackUrl:
        needsAvatar && avatars.isPending ? null : group.ownerAvatarFallbackUrl,
      storage: {
        limitBytes: plan?.data?.storage_limit_bytes,
        usedBytes: plan?.data?.storage_used_bytes,
        isPending: plan?.isPending ?? false,
      },
    };
  });

  return (
    <div className="flex flex-col gap-3">
      <MobileGroupCards groups={rows} onEnterGroup={onEnterGroup} />
      <DesktopGroupRows groups={rows} onEnterGroup={onEnterGroup} />
      <GroupsPagination
        page={page}
        pageSize={pageSize}
        totalCount={totalCount}
        onPageChange={onPageChange}
      />
    </div>
  );
}

function EnterGroupButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="md"
      radius="md"
      onClick={onClick}
      className="h-8.5 gap-1.5 border-neutral-20 bg-white px-3 text-xs font-semibold text-primary-80 hover:border-primary-30 hover:bg-primary-10/50"
    >
      <span>مشاهدهٔ اکیپ</span>
      <ArrowLeft className="size-3.5" aria-hidden="true" />
    </Button>
  );
}

function MobileGroupCards({ groups, onEnterGroup }: GroupRowsProps) {
  'use memo';

  return (
    <div className="flex flex-col gap-2.5 md:hidden">
      {groups.map((group) => (
        <article
          key={group.id}
          className="flex flex-col gap-2.5 rounded-2xl border border-primary-20/75 bg-white p-3 shadow-[0_2px_8px_-3px_rgba(35,31,94,0.06)]"
        >
          <div className="flex items-start gap-3">
            {/* Right/start info column */}
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate text-[14.5px] leading-5 font-bold text-primary-80">
                  {group.title}
                </h3>
                <AdminGroupStatusChip status={group.status} />
              </div>

              <AdminGroupStorage
                activeDays={group.activeDays}
                {...group.storage}
              />

              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <UserAvatar
                    name={group.ownerName}
                    avatarUrl={group.ownerAvatarUrl ?? undefined}
                    fallbackAvatarUrl={
                      group.ownerAvatarFallbackUrl ?? undefined
                    }
                    size="xs"
                    className="size-5.5 shrink-0 rounded-md bg-primary-10 text-[10px] font-bold text-primary-70"
                  />
                  <span className="truncate text-xs font-medium text-neutral-80">
                    {group.ownerName}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-neutral-60 tabular-nums">
                  <Users
                    className="size-3.5 text-neutral-50"
                    aria-hidden="true"
                  />
                  {formatNumber(group.memberCount)} عضو
                </span>

                {group.plan === 'PREMIUM' ? (
                  <span className="inline-flex h-5.5 items-center gap-1 rounded-full bg-[#fff3d6] px-2 text-[10.5px] font-semibold whitespace-nowrap text-[#996300]">
                    <Crown
                      className="size-3 shrink-0 text-accent-50"
                      aria-hidden="true"
                    />
                    پریمیوم
                  </span>
                ) : (
                  <span className="inline-flex h-5.5 items-center gap-1 rounded-full bg-[#e6faf7] px-2 text-[10.5px] font-semibold whitespace-nowrap text-[#006b5f]">
                    <Users
                      className="size-3 shrink-0 text-secondary-70"
                      aria-hidden="true"
                    />
                    عادی
                  </span>
                )}
              </div>
            </div>

            {/* Left/end square rounded cover thumbnail */}
            <AdminGroupCover group={group} className="size-18 text-xl" />
          </div>

          {/* Footer: Created date (right/start) + Enter button (left/end) */}
          <div className="flex items-center justify-between gap-2 border-t border-primary-20/45 pt-2.5">
            <span className="text-[11.5px] font-medium whitespace-nowrap text-neutral-50 tabular-nums">
              {group.createdAtLabel}
            </span>

            <EnterGroupButton onClick={() => onEnterGroup(group)} />
          </div>
        </article>
      ))}
    </div>
  );
}

function DesktopGroupRows({ groups, onEnterGroup }: GroupRowsProps) {
  'use memo';

  return (
    <div className="hidden overflow-hidden rounded-2xl border border-primary-20/75 bg-white md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-start">
          <thead>
            <tr className="border-b border-primary-20/70 bg-primary-10/60 text-[11.5px] font-bold text-primary-70">
              <th className="px-4 py-3 text-start">اکیپ</th>
              <th className="px-3 py-3 text-start">مالک</th>
              <th className="px-3 py-3 text-center">اعضا</th>
              <th className="px-3 py-3 text-start">نوع</th>
              <th className="px-3 py-3 text-start">وضعیت</th>
              <th className="px-3 py-3 text-start">حجم باقی‌مانده / عمر</th>
              <th className="px-3 py-3 text-start">تاریخ ساخت</th>
              <th className="px-4 py-3 text-end">عملیات</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-primary-20/45 text-sm">
            {groups.map((group) => (
              <tr
                key={group.id}
                className="transition-colors hover:bg-primary-10/30"
              >
                <td className="px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <AdminGroupCover group={group} className="size-9 text-sm" />
                    <span className="truncate font-bold text-primary-80">
                      {group.title}
                    </span>
                  </div>
                </td>

                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <UserAvatar
                      name={group.ownerName}
                      avatarUrl={group.ownerAvatarUrl ?? undefined}
                      fallbackAvatarUrl={
                        group.ownerAvatarFallbackUrl ?? undefined
                      }
                      size="xs"
                      className="size-7 shrink-0 rounded-md bg-primary-10 text-xs font-bold text-primary-70"
                    />
                    <span className="truncate text-sm font-medium text-neutral-80">
                      {group.ownerName}
                    </span>
                  </div>
                </td>

                <td className="px-3 py-3 text-center font-semibold text-primary-80 tabular-nums">
                  {formatNumber(group.memberCount)}
                </td>

                <td className="px-3 py-3">
                  {group.plan === 'PREMIUM' ? (
                    <span className="inline-flex h-6.5 items-center gap-1.5 rounded-full bg-[#fff3d6] px-2.5 text-caption font-semibold whitespace-nowrap text-[#996300]">
                      <Crown
                        className="size-3.5 shrink-0 text-accent-50"
                        aria-hidden="true"
                      />
                      پریمیوم
                    </span>
                  ) : (
                    <span className="inline-flex h-6.5 items-center gap-1.5 rounded-full bg-[#e6faf7] px-2.5 text-caption font-semibold whitespace-nowrap text-[#006b5f]">
                      <Users
                        className="size-3.5 shrink-0 text-secondary-70"
                        aria-hidden="true"
                      />
                      عادی
                    </span>
                  )}
                </td>

                <td className="px-3 py-3">
                  <AdminGroupStatusChip status={group.status} />
                </td>
                <td className="px-3 py-3 whitespace-nowrap">
                  <AdminGroupStorage
                    activeDays={group.activeDays}
                    {...group.storage}
                  />
                </td>

                <td className="px-3 py-3 text-xs font-medium whitespace-nowrap text-neutral-60 tabular-nums">
                  {group.createdAtLabel}
                </td>

                <td className="px-4 py-3 text-end">
                  <EnterGroupButton onClick={() => onEnterGroup(group)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function GroupsPagination({
  page,
  pageSize,
  totalCount,
  onPageChange,
}: Pick<
  AdminGroupsTableProps,
  'page' | 'pageSize' | 'totalCount' | 'onPageChange'
>) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startIndex = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIndex = Math.min(totalCount, page * pageSize);
  const pageNumbers = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((left, right) => left - right);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary-20/60 bg-primary-10/25 px-3.5 py-2.5 md:rounded-t-none md:border-t md:px-4 md:py-3">
      <p className="text-xs font-medium text-neutral-60 tabular-nums">
        نمایش {formatNumber(startIndex)} تا {formatNumber(endIndex)} از{' '}
        {formatNumber(totalCount)} مورد
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="صفحه قبل"
            className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-primary-20 bg-white text-primary-70 transition-colors hover:bg-primary-10/60 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>

          {pageNumbers.map((pageNumber, index) => {
            const isActive = pageNumber === page;
            const previousPage = pageNumbers[index - 1] ?? pageNumber;
            return (
              <span key={pageNumber} className="flex items-center gap-1.5">
                {pageNumber - previousPage > 1 && (
                  <span aria-hidden="true" className="text-neutral-60">
                    …
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onPageChange(pageNumber)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex size-8 cursor-pointer items-center justify-center rounded-lg text-xs font-bold tabular-nums transition-colors',
                    isActive
                      ? 'bg-primary-70 text-white shadow-xs'
                      : 'border border-primary-20 bg-white text-neutral-70 hover:bg-primary-10/60',
                  )}
                >
                  {formatNumber(pageNumber)}
                </button>
              </span>
            );
          })}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="صفحه بعد"
            className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-primary-20 bg-white text-primary-70 transition-colors hover:bg-primary-10/60 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
