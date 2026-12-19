import React from 'react';
import { Plus } from 'lucide-react';
import { SegmentedSwitch } from '@/components/custom/segmented-switch';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { Receipt, ReceiptTabFilter } from '../../types';
import { DongPagination } from '../DongPagination';
import { RECEIPTS_PAGE_SIZE } from './receipt-filters';

interface MobileReceiptsSectionProps {
  mobileDirection: 'received' | 'sent';
  receivedCount: number;
  sentCount: number;
  pendingReceivedCount: number;
  activeFilter: ReceiptTabFilter;
  filteredCount: number;
  paginatedReceipts: Receipt[];
  activePage: number;
  isFetching?: boolean;
  countsByFilter: Record<ReceiptTabFilter, number>;
  canRegisterPayments: boolean;
  busyReceiptIds?: Set<string>;
  confirmDeleteId: string | null;
  onDirectionChange: (direction: 'received' | 'sent') => void;
  onFilterChange: (filter: ReceiptTabFilter) => void;
  onPageChange: (page: number) => void;
  onConfirmDeleteIdChange: (id: string | null) => void;
  onRegisterNewReceipt: () => void;
  onOpenReceiptDetails: (receipt: Receipt) => void;
  onApproveReceipt: (receipt: Receipt) => void;
  onRejectReceipt: (receipt: Receipt) => void;
  onDeleteReceipt?: (receipt: Receipt) => Promise<boolean | void> | void;
}

export const MobileReceiptsSection: React.FC<MobileReceiptsSectionProps> = ({
  mobileDirection,
  receivedCount,
  sentCount,
  pendingReceivedCount,
  activeFilter,
  filteredCount,
  paginatedReceipts,
  activePage,
  isFetching = false,
  countsByFilter,
  canRegisterPayments,
  busyReceiptIds,
  confirmDeleteId,
  onDirectionChange,
  onFilterChange,
  onPageChange,
  onConfirmDeleteIdChange,
  onRegisterNewReceipt,
  onOpenReceiptDetails,
  onApproveReceipt,
  onRejectReceipt,
  onDeleteReceipt,
}) => {
  return (
    <div className="flex flex-col gap-3.5 sm:hidden">
      {/* Compact Contextual Action Bar */}
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-linear-to-r from-[#005249] to-[#018576] px-4 py-3.5 text-white shadow-md">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-white">رسیدهای اکیپ</h2>
          <span className="mt-0.5 block text-[11px] font-medium text-white/85 tabular-nums">
            {pendingReceivedCount > 0
              ? `${toPersianDigits(pendingReceivedCount)} رسید نیازمند بررسی شما`
              : 'تمام رسیدهای دریافتی بررسی شده‌اند'}
          </span>
        </div>
        <button
          type="button"
          disabled={!canRegisterPayments}
          onClick={onRegisterNewReceipt}
          className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-linear-to-b from-[#ffd966] to-[#f4b738] px-3.5 text-xs font-bold text-[#281e62] shadow-[0_3px_10px_rgba(40,30,98,0.12)] transition-colors hover:brightness-105 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="size-4" />
          <span>رسید جدید</span>
        </button>
      </div>

      {/* Direction Switcher: Received vs Sent */}
      <SegmentedSwitch
        options={[
          {
            id: 'received' as const,
            label: `دریافتی (${toPersianDigits(receivedCount)})`,
          },
          {
            id: 'sent' as const,
            label: `ارسالی (${toPersianDigits(sentCount)})`,
          },
        ]}
        value={mobileDirection}
        onChange={onDirectionChange}
        mobileLayout="fill"
        ariaLabel="نوع رسیدها"
      />

      {/* Wrapping Filter Chips with Counts */}
      <div className="grid grid-cols-2 gap-1.5">
        {(
          [
            { id: 'all', label: 'همه' },
            { id: 'pending', label: 'در انتظار' },
            { id: 'approved', label: 'تأیید شده' },
            { id: 'rejected', label: 'رد شده' },
            ...(countsByFilter.canceled > 0 || activeFilter === 'canceled'
              ? [{ id: 'canceled' as const, label: 'لغو شده' }]
              : []),
          ] as const
        ).map((chip) => {
          const isActive = activeFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => onFilterChange(chip.id)}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
                isActive
                  ? 'border-secondary-70 bg-secondary-70 text-white'
                  : 'border-neutral-20 bg-white text-neutral-70'
              }`}
            >
              <span>{chip.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-neutral-10 text-neutral-60'
                }`}
              >
                {toPersianDigits(countsByFilter[chip.id])}
              </span>
            </button>
          );
        })}
      </div>

      {/* Mobile Receipt Cards */}
      <div className={isFetching ? 'opacity-65 transition-opacity' : ''}>
        {paginatedReceipts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/20 py-10 text-center text-caption text-neutral-60">
            رسیدی با این وضعیت وجود ندارد.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {paginatedReceipts.map((receipt) => {
              const counterpart =
                mobileDirection === 'received'
                  ? receipt.sender
                  : receipt.receiver;
              const canApprove =
                receipt.canConfirm ??
                (mobileDirection === 'received' &&
                  receipt.status === 'pending');
              const canReject =
                receipt.canReject ??
                (mobileDirection === 'received' &&
                  receipt.status === 'pending');
              const isReceivedPending =
                mobileDirection === 'received' &&
                receipt.status === 'pending' &&
                (canApprove || canReject);
              const isBusy = busyReceiptIds?.has(receipt.id) ?? false;

              return (
                <div
                  key={receipt.id}
                  className={`flex flex-col gap-3 rounded-2xl border p-3.5 ${
                    isReceivedPending
                      ? 'border-accent-30/80 bg-accent-10/25'
                      : 'border-neutral-20/80 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <UserAvatar
                        name={counterpart.name}
                        avatarUrl={counterpart.avatarUrl}
                        fallbackAvatarUrl={counterpart.fallbackAvatarUrl}
                        size="md"
                        className="size-9.5 ring-1 ring-primary-20/80"
                      />
                      <div className="min-w-0">
                        <span className="block truncate text-caption font-bold text-primary-80">
                          {counterpart.name}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-neutral-60">
                          {mobileDirection === 'received'
                            ? 'ارسال از طرف عضو'
                            : 'ارسال به'}
                          {' • '}
                          {toPersianDigits(receipt.date)}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 text-end">
                      <span className="block text-sm font-extrabold text-primary-80 tabular-nums">
                        {formatNumber(receipt.amount)}{' '}
                        <span className="text-[11px] font-medium text-neutral-60">
                          تومان
                        </span>
                      </span>
                      {!isReceivedPending && (
                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            receipt.status === 'approved'
                              ? 'bg-success-10 text-success-60'
                              : receipt.status === 'rejected' ||
                                  receipt.status === 'canceled'
                                ? 'bg-danger-10 text-danger-50'
                                : 'bg-warning-10 text-warning-60'
                          }`}
                        >
                          {receipt.status === 'approved'
                            ? 'تأیید شده'
                            : receipt.status === 'canceled'
                              ? 'لغو شده'
                              : receipt.status === 'rejected'
                                ? 'رد شده'
                                : 'در انتظار'}
                        </span>
                      )}
                    </div>
                  </div>

                  {isReceivedPending ? (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenReceiptDetails(receipt)}
                        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-neutral-20 bg-white px-3 text-xs font-medium text-neutral-70 focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        جزئیات
                      </button>
                      <div className="flex items-center gap-1.5">
                        {canReject && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onRejectReceipt(receipt)}
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-danger-30 bg-white px-3.5 text-xs font-bold text-danger-50 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            رد رسید
                          </button>
                        )}
                        {canApprove && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onApproveReceipt(receipt)}
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-success-60 px-3.5 text-xs font-bold text-white hover:bg-success-50 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            تأیید رسید
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end gap-1.5">
                      {mobileDirection === 'sent' &&
                        onDeleteReceipt &&
                        (receipt.canDelete ?? receipt.status === 'pending') &&
                        (confirmDeleteId === receipt.id ? (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                void Promise.resolve(
                                  onDeleteReceipt(receipt),
                                ).finally(() => onConfirmDeleteIdChange(null));
                              }}
                              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-danger-50 px-3 text-xs font-bold text-white focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              تأیید حذف
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => onConfirmDeleteIdChange(null)}
                              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-neutral-20 bg-white px-2.5 text-xs font-medium text-neutral-70 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              انصراف
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onConfirmDeleteIdChange(receipt.id)}
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-danger-30 bg-danger-10/40 px-3 text-xs font-bold text-danger-50 focus-visible:outline-2 focus-visible:outline-ring active:scale-97"
                          >
                            لغو و حذف
                          </button>
                        ))}
                      <button
                        type="button"
                        onClick={() => onOpenReceiptDetails(receipt)}
                        className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-neutral-20 bg-neutral-10/60 px-3.5 text-xs font-semibold text-primary-80 focus-visible:outline-2 focus-visible:outline-ring active:bg-secondary-10/40"
                      >
                        مشاهده جزئیات
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <DongPagination
        page={activePage}
        pageSize={RECEIPTS_PAGE_SIZE}
        totalItems={filteredCount}
        size="sm"
        onPageChange={onPageChange}
      />
    </div>
  );
};
