import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import React from 'react';
import { Coins, FileCheck, FileText, Plus } from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { ApiSettlementDirectionCounts } from '../../api/dong-api';
import type { Receipt } from '../../types';
import { DongPagination } from '../DongPagination';
import { ReceiptFilterBar, ReceiptSummaryGroup } from './ReceiptSummaryGroup';
import {
  RECEIPTS_PAGE_SIZE,
  computeReceiptCounts,
  type ReceiptTabFilter,
} from './receipt-filters';

interface DesktopReceiptsSectionProps {
  receivedReceipts: Receipt[];
  sentReceipts: Receipt[];
  isReceivedFetching?: boolean;
  isSentFetching?: boolean;
  receivedCounts?: ApiSettlementDirectionCounts;
  sentCounts?: ApiSettlementDirectionCounts;
  filteredReceivedCount: number;
  filteredSentCount: number;
  paginatedReceived: Receipt[];
  paginatedSent: Receipt[];
  receivedFilter: ReceiptTabFilter;
  sentFilter: ReceiptTabFilter;
  receivedPage: number;
  sentPage: number;
  canRegisterPayments: boolean;
  busyReceiptIds?: Set<string>;
  confirmDeleteId: string | null;
  onReceivedFilterChange: (filter: ReceiptTabFilter) => void;
  onSentFilterChange: (filter: ReceiptTabFilter) => void;
  onReceivedPageChange: (page: number) => void;
  onSentPageChange: (page: number) => void;
  onConfirmDeleteIdChange: (id: string | null) => void;
  onRegisterNewReceipt: () => void;
  onOpenReceiptDetails: (receipt: Receipt) => void;
  onApproveReceipt: (receipt: Receipt) => void;
  onRejectReceipt: (receipt: Receipt) => void;
  onDeleteReceipt?: (receipt: Receipt) => Promise<boolean | void> | void;
}

export const DesktopReceiptsSection: React.FC<DesktopReceiptsSectionProps> = ({
  receivedReceipts,
  sentReceipts,
  isReceivedFetching = false,
  isSentFetching = false,
  receivedCounts,
  sentCounts,
  filteredReceivedCount,
  filteredSentCount,
  paginatedReceived,
  paginatedSent,
  receivedFilter,
  sentFilter,
  receivedPage,
  sentPage,
  canRegisterPayments,
  busyReceiptIds,
  confirmDeleteId,
  onReceivedFilterChange,
  onSentFilterChange,
  onReceivedPageChange,
  onSentPageChange,
  onConfirmDeleteIdChange,
  onRegisterNewReceipt,
  onOpenReceiptDetails,
  onApproveReceipt,
  onRejectReceipt,
  onDeleteReceipt,
}) => {
  const admin = useGroupAdminMode();
  const resolvedReceivedCounts = computeReceiptCounts(
    receivedReceipts,
    receivedCounts,
  );
  const resolvedSentCounts = computeReceiptCounts(sentReceipts, sentCounts);

  return (
    <>
      {!admin && <>
      {/* Top CTA Banner + Sent/Received Summary Cards */}
      <div className="hidden grid-cols-1 items-stretch gap-4 sm:grid lg:grid-cols-12">
        <div className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-3xl bg-linear-to-br from-[#018576] to-[#005249] p-6 text-white shadow-md lg:col-span-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -left-10 size-44 rounded-full bg-white/8"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -bottom-10 size-32 rounded-full bg-white/8"
          />

          <div className="relative z-10 flex flex-col gap-2 text-start">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white/95 backdrop-blur-xs">
              <FileCheck className="size-3.5" />
              مدیریت رسیدهای اکیپ
            </span>
            <h2 className="text-heading-5 font-bold text-white">
              پرداخت کرده‌اید؟ رسید را ثبت کنید
            </h2>
            <p className="text-caption leading-relaxed text-white/90">
              فیش یا رسید پرداخت را بارگذاری کنید تا گیرنده آن را بررسی و تأیید
              کند.
            </p>
          </div>

          <div className="relative z-10 flex items-center">
            <button
              type="button"
              disabled={!canRegisterPayments}
              onClick={onRegisterNewReceipt}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-linear-to-b from-[#ffd966] to-[#f4b738] px-5 py-2.5 text-button-sm font-bold text-[#281e62] shadow-[0_4px_12px_rgba(0,0,0,0.16)] transition-colors hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-97 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Plus className="size-4" />
              ثبت رسید جدید
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 lg:col-span-7">
          <ReceiptSummaryGroup
            title="رسیدهای ارسالی"
            icon={<Coins className="size-4" />}
            receipts={sentReceipts}
            counts={sentCounts}
            activeFilter={sentFilter}
            onSelectFilter={onSentFilterChange}
          />
          <ReceiptSummaryGroup
            title="رسیدهای دریافتی"
            icon={<FileText className="size-4" />}
            receipts={receivedReceipts}
            counts={receivedCounts}
            activeFilter={receivedFilter}
            onSelectFilter={onReceivedFilterChange}
          />
        </div>
      </div>

      </>}
      {/* Two Columns Grid: Received + Sent */}
      <div className={admin ? 'grid grid-cols-1 gap-5' : 'hidden grid-cols-1 gap-5 sm:grid lg:grid-cols-2'}>
        {/* Column 1: Received Receipts */}
        <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-20/70 pb-3.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <div className="flex size-7.5 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                  <FileCheck className="size-4" />
                </div>
                <h2 className="truncate text-sm font-bold text-primary-80 sm:text-base">
                  {admin ? 'رسیدهای تسویه اکیپ' : 'رسیدهای دریافتی'}
                </h2>
                <span className="shrink-0 rounded-full bg-secondary-10 px-2 py-0.5 text-[11px] font-bold text-secondary-80 tabular-nums">
                  {toPersianDigits(filteredReceivedCount)} مورد
                </span>
              </div>

              <div className="shrink-0">
                <ReceiptFilterBar
                  active={receivedFilter}
                  showCanceled={resolvedReceivedCounts.canceled > 0}
                  onChange={onReceivedFilterChange}
                />
              </div>
            </div>

            <div
              className={
                isReceivedFetching ? 'opacity-65 transition-opacity' : ''
              }
            >
              {paginatedReceived.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/20 py-10 text-center text-caption text-neutral-60">
                  رسیدی با این وضعیت وجود ندارد.
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {paginatedReceived.map((receipt) => {
                    const isBusy = busyReceiptIds?.has(receipt.id) ?? false;
                    return (
                      <div
                        key={receipt.id}
                        className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-neutral-20/75 bg-neutral-10/35 px-3.5 py-3 text-caption transition-colors hover:border-secondary-20 hover:bg-white sm:grid sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-3"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <UserAvatar
                            name={receipt.sender.name}
                            avatarUrl={receipt.sender.avatarUrl}
                            fallbackAvatarUrl={receipt.sender.fallbackAvatarUrl}
                            size="md"
                            className="size-9 ring-1 ring-primary-20/80"
                          />
                          <div className="min-w-0 text-start">
                            <span className="block truncate font-bold text-primary-80">
                              {receipt.sender.name}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] text-neutral-60">
                              {toPersianDigits(receipt.date)}
                              {receipt.time
                                ? ` • ${toPersianDigits(receipt.time)}`
                                : ''}
                            </span>
                          </div>
                        </div>

                        <div className="min-w-26 text-end sm:text-center">
                          <span className="font-bold text-primary-80 tabular-nums">
                            {formatNumber(receipt.amount)}
                          </span>{' '}
                          <span className="text-[11px] font-medium text-neutral-60">
                            تومان
                          </span>
                        </div>

                        <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:ms-0">
                          {!admin &&
                          receipt.status === 'pending' &&
                          (receipt.canConfirm ?? true) &&
                          (receipt.canReject ?? true) ? (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onApproveReceipt(receipt)}
                                className="cursor-pointer rounded-sm bg-success-60 px-3 py-1.5 text-[11px] font-bold text-white shadow-2xs transition-colors hover:bg-success-50 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                تأیید
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onRejectReceipt(receipt)}
                                className="cursor-pointer rounded-sm border border-danger-30 bg-white px-3 py-1.5 text-[11px] font-bold text-danger-50 transition-colors hover:bg-danger-10 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                رد
                              </button>
                            </>
                          ) : receipt.status === 'pending' ? (
                            <span className="rounded-full bg-warning-10 px-2.5 py-1 text-[11px] font-bold text-warning-60">
                              در انتظار
                            </span>
                          ) : receipt.status === 'approved' ? (
                            <span className="rounded-full bg-success-10 px-2.5 py-1 text-[11px] font-bold text-success-60">
                              {admin ? 'تأیید شده' : 'تأیید کردید'}
                            </span>
                          ) : (
                            <span className="rounded-full bg-danger-10 px-2.5 py-1 text-[11px] font-bold text-danger-50">
                              {receipt.status === 'canceled'
                                ? 'لغو شده'
                                : admin
                                  ? 'رد شده'
                                  : 'رد کردید'}
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => onOpenReceiptDetails(receipt)}
                            className="cursor-pointer rounded-sm border border-neutral-20 bg-white px-3 py-1.5 text-[11px] font-medium text-neutral-70 transition-colors hover:border-secondary-40 hover:bg-secondary-10/40 hover:text-primary-80 focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            جزئیات
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <DongPagination
            page={receivedPage}
            pageSize={RECEIPTS_PAGE_SIZE}
            totalItems={filteredReceivedCount}
            size="sm"
            onPageChange={onReceivedPageChange}
          />
        </div>

        {!admin && <>
        {/* Column 2: Sent Receipts */}
        <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-20/70 pb-3.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <div className="flex size-7.5 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                  <Coins className="size-4" />
                </div>
                <h2 className="truncate text-sm font-bold text-primary-80 sm:text-base">
                  رسیدهای ارسالی
                </h2>
                <span className="shrink-0 rounded-full bg-secondary-10 px-2 py-0.5 text-[11px] font-bold text-secondary-80 tabular-nums">
                  {toPersianDigits(filteredSentCount)} مورد
                </span>
              </div>

              <div className="shrink-0">
                <ReceiptFilterBar
                  active={sentFilter}
                  showCanceled={resolvedSentCounts.canceled > 0}
                  onChange={onSentFilterChange}
                />
              </div>
            </div>

            <div
              className={isSentFetching ? 'opacity-65 transition-opacity' : ''}
            >
              {paginatedSent.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/20 py-10 text-center text-caption text-neutral-60">
                  رسید ارسالی با این وضعیت وجود ندارد.
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {paginatedSent.map((receipt) => {
                    const isBusy = busyReceiptIds?.has(receipt.id) ?? false;
                    return (
                      <div
                        key={receipt.id}
                        className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-neutral-20/75 bg-neutral-10/35 px-3.5 py-3 text-caption transition-colors hover:border-secondary-20 hover:bg-white sm:grid sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-3"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <UserAvatar
                            name={receipt.receiver.name}
                            avatarUrl={receipt.receiver.avatarUrl}
                            fallbackAvatarUrl={
                              receipt.receiver.fallbackAvatarUrl
                            }
                            size="md"
                            className="size-9 ring-1 ring-primary-20/80"
                          />
                          <div className="min-w-0 text-start">
                            <span className="block truncate font-bold text-primary-80">
                              {receipt.receiver.name}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] text-neutral-60">
                              {toPersianDigits(receipt.date)}
                              {receipt.time
                                ? ` • ${toPersianDigits(receipt.time)}`
                                : ''}
                            </span>
                          </div>
                        </div>

                        <div className="min-w-26 text-end sm:text-center">
                          <span className="font-bold text-primary-80 tabular-nums">
                            {formatNumber(receipt.amount)}
                          </span>{' '}
                          <span className="text-[11px] font-medium text-neutral-60">
                            تومان
                          </span>
                        </div>

                        <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:ms-0">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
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

                          {onDeleteReceipt &&
                            (receipt.canDelete ??
                              receipt.status === 'pending') &&
                            (confirmDeleteId === receipt.id ? (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    void Promise.resolve(
                                      onDeleteReceipt(receipt),
                                    ).finally(() =>
                                      onConfirmDeleteIdChange(null),
                                    );
                                  }}
                                  className="cursor-pointer rounded-sm bg-danger-50 px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-danger-60 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  تأیید حذف
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => onConfirmDeleteIdChange(null)}
                                  className="cursor-pointer rounded-sm border border-neutral-20 bg-white px-2.5 py-1.5 text-[11px] font-medium text-neutral-70 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  انصراف
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  onConfirmDeleteIdChange(receipt.id)
                                }
                                className="cursor-pointer rounded-sm border border-danger-30 bg-danger-10/40 px-2.5 py-1.5 text-[11px] font-bold text-danger-50 transition-colors hover:bg-danger-10"
                              >
                                لغو و حذف
                              </button>
                            ))}

                          <button
                            type="button"
                            onClick={() => onOpenReceiptDetails(receipt)}
                            className="cursor-pointer rounded-sm border border-neutral-20 bg-white px-3 py-1.5 text-[11px] font-medium text-neutral-70 transition-colors hover:border-secondary-40 hover:bg-secondary-10/40 hover:text-primary-80"
                          >
                            جزئیات
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <DongPagination
            page={sentPage}
            pageSize={RECEIPTS_PAGE_SIZE}
            totalItems={filteredSentCount}
            size="sm"
            onPageChange={onSentPageChange}
          />
        </div>
        </>}
      </div>
    </>
  );
};
