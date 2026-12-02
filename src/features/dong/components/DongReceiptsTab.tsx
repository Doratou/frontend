import React, { useState } from 'react';
import {
  Plus,
  FileCheck,
  FileText,
  Coins,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { Receipt } from '../types';
import { DongSegmentedSwitch } from './DongSegmentedSwitch';

interface DongReceiptsTabProps {
  receivedReceipts: Receipt[];
  sentReceipts: Receipt[];
  canRegisterPayments?: boolean;
  onRegisterNewReceipt: () => void;
  onOpenReceiptDetails: (receipt: Receipt) => void;
  onApproveReceipt: (receipt: Receipt) => void;
  onRejectReceipt: (receipt: Receipt) => void;
  onDeleteReceipt?: (receipt: Receipt) => void;
}

type TabFilter = 'all' | 'approved' | 'rejected' | 'pending';

const PAGE_SIZE = 5;

const FILTER_OPTIONS: { id: TabFilter; label: string }[] = [
  { id: 'all', label: 'همه' },
  { id: 'approved', label: 'تأیید شده' },
  { id: 'rejected', label: 'رد شده' },
  { id: 'pending', label: 'در انتظار' },
];

interface ReceiptFilterBarProps {
  active: TabFilter;
  onChange: (filter: TabFilter) => void;
}

function ReceiptFilterBar({ active, onChange }: ReceiptFilterBarProps) {
  return (
    <DongSegmentedSwitch
      options={FILTER_OPTIONS}
      value={active}
      onChange={onChange}
      size="sm"
      ariaLabel="فیلتر وضعیت رسیدها"
    />
  );
}

interface ReceiptPaginationProps {
  page: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

function ReceiptPagination({
  page,
  totalItems,
  onPageChange,
}: ReceiptPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(safePage * PAGE_SIZE, totalItems);

  return (
    <div className="mt-4 flex items-center justify-between border-t border-neutral-20/70 pt-3.5 text-[11px] text-neutral-50">
      <span className="tabular-nums">
        {totalItems === 0
          ? '۰ مورد'
          : `نمایش ${toPersianDigits(startItem)} تا ${toPersianDigits(endItem)} از ${toPersianDigits(totalItems)}`}
      </span>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(1)}
            aria-label="صفحه اول"
            className="cursor-pointer rounded-lg border border-neutral-20 p-1 text-neutral-70 transition-colors hover:bg-neutral-10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronsRight className="size-3.5" />
          </button>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            aria-label="صفحه قبل"
            className="cursor-pointer rounded-lg border border-neutral-20 p-1 text-neutral-70 transition-colors hover:bg-neutral-10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="size-3.5" />
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={`min-w-6 cursor-pointer rounded-lg px-2 py-0.5 text-center font-bold tabular-nums transition-colors ${
                p === safePage
                  ? 'bg-secondary-70 text-white shadow-2xs'
                  : 'border border-neutral-20 text-neutral-70 hover:bg-neutral-10'
              }`}
            >
              {toPersianDigits(p)}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            aria-label="صفحه بعد"
            className="cursor-pointer rounded-lg border border-neutral-20 p-1 text-neutral-70 transition-colors hover:bg-neutral-10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(totalPages)}
            aria-label="صفحه آخر"
            className="cursor-pointer rounded-lg border border-neutral-20 p-1 text-neutral-70 transition-colors hover:bg-neutral-10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronsLeft className="size-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

interface ReceiptSummaryGroupProps {
  title: string;
  icon: React.ReactNode;
  receipts: Receipt[];
  activeFilter: TabFilter;
  onSelectFilter: (filter: TabFilter) => void;
}

function ReceiptSummaryGroup({
  title,
  icon,
  receipts,
  activeFilter,
  onSelectFilter,
}: ReceiptSummaryGroupProps) {
  const pendingCount = receipts.filter((r) => r.status === 'pending').length;
  const approvedCount = receipts.filter((r) => r.status === 'approved').length;
  const rejectedCount = receipts.filter((r) => r.status === 'rejected').length;

  const boxes: {
    status: Exclude<TabFilter, 'all'>;
    label: string;
    count: number;
    boxClass: string;
    activeRingClass: string;
    countClass: string;
  }[] = [
    {
      status: 'pending',
      label: 'در انتظار',
      count: pendingCount,
      boxClass:
        'border-warning-30/80 bg-warning-10/60 text-neutral-70 hover:bg-warning-10',
      activeRingClass: 'ring-2 ring-warning-40/60',
      countClass: 'text-warning-50',
    },
    {
      status: 'approved',
      label: 'تأیید شده',
      count: approvedCount,
      boxClass:
        'border-success-30/80 bg-success-10/60 text-neutral-70 hover:bg-success-10',
      activeRingClass: 'ring-2 ring-success-40/60',
      countClass: 'text-success-50',
    },
    {
      status: 'rejected',
      label: 'رد شده',
      count: rejectedCount,
      boxClass:
        'border-danger-30/80 bg-danger-10/60 text-neutral-70 hover:bg-danger-10',
      activeRingClass: 'ring-2 ring-danger-30/70',
      countClass: 'text-danger-50',
    },
  ];

  return (
    <div className="rounded-2xl border border-primary-20/80 bg-white p-3.5 shadow-2xs">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70">
            {icon}
          </div>
          <h4 className="text-caption font-bold text-primary-80">{title}</h4>
        </div>
        <span className="text-[11px] font-medium text-neutral-50 tabular-nums">
          کل: {toPersianDigits(receipts.length)} مورد
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {boxes.map((box) => {
          const isSelected = activeFilter === box.status;
          return (
            <button
              key={box.status}
              type="button"
              onClick={() =>
                onSelectFilter(isSelected ? 'all' : box.status)
              }
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 transition-all active:scale-98 ${box.boxClass} ${
                isSelected ? box.activeRingClass : ''
              }`}
            >
              <span
                className={`text-base leading-none font-extrabold tabular-nums sm:text-lg ${box.countClass}`}
              >
                {toPersianDigits(box.count)}
              </span>
              <span className="truncate text-[11px] font-semibold">
                {box.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const STATUS_PRIORITY: Record<Receipt['status'], number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
};

function sortPendingFirst(items: Receipt[]): Receipt[] {
  return [...items].sort(
    (a, b) => STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status],
  );
}

export const DongReceiptsTab: React.FC<DongReceiptsTabProps> = ({
  receivedReceipts,
  sentReceipts,
  canRegisterPayments = true,
  onRegisterNewReceipt,
  onOpenReceiptDetails,
  onApproveReceipt,
  onRejectReceipt,
  onDeleteReceipt,
}) => {
  const [mobileDirection, setMobileDirection] = useState<'received' | 'sent'>(
    'received',
  );
  const [receivedFilter, setReceivedFilter] = useState<TabFilter>('all');
  const [sentFilter, setSentFilter] = useState<TabFilter>('all');
  const [receivedPage, setReceivedPage] = useState(1);
  const [sentPage, setSentPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleReceivedFilterChange = (filter: TabFilter) => {
    setReceivedFilter(filter);
    setReceivedPage(1);
  };

  const handleSentFilterChange = (filter: TabFilter) => {
    setSentFilter(filter);
    setSentPage(1);
  };

  const filteredReceived = sortPendingFirst(
    receivedReceipts.filter((r) =>
      receivedFilter === 'all' ? true : r.status === receivedFilter,
    ),
  );

  const filteredSent = sortPendingFirst(
    sentReceipts.filter((r) =>
      sentFilter === 'all' ? true : r.status === sentFilter,
    ),
  );

  const receivedTotalPages = Math.max(
    1,
    Math.ceil(filteredReceived.length / PAGE_SIZE),
  );
  const safeReceivedPage = Math.min(receivedPage, receivedTotalPages);
  const paginatedReceived = filteredReceived.slice(
    (safeReceivedPage - 1) * PAGE_SIZE,
    safeReceivedPage * PAGE_SIZE,
  );

  const sentTotalPages = Math.max(
    1,
    Math.ceil(filteredSent.length / PAGE_SIZE),
  );
  const safeSentPage = Math.min(sentPage, sentTotalPages);
  const paginatedSent = filteredSent.slice(
    (safeSentPage - 1) * PAGE_SIZE,
    safeSentPage * PAGE_SIZE,
  );

  const activeMobileReceipts =
    mobileDirection === 'received' ? receivedReceipts : sentReceipts;
  const activeMobileFilter =
    mobileDirection === 'received' ? receivedFilter : sentFilter;
  const setActiveMobileFilter =
    mobileDirection === 'received'
      ? handleReceivedFilterChange
      : handleSentFilterChange;
  const activeMobileFiltered =
    mobileDirection === 'received' ? filteredReceived : filteredSent;
  const activeMobilePaginated =
    mobileDirection === 'received' ? paginatedReceived : paginatedSent;
  const activeMobilePage =
    mobileDirection === 'received' ? safeReceivedPage : safeSentPage;
  const setActiveMobilePage =
    mobileDirection === 'received' ? setReceivedPage : setSentPage;

  const mobileCounts: Record<TabFilter, number> = {
    all: activeMobileReceipts.length,
    pending: activeMobileReceipts.filter((r) => r.status === 'pending').length,
    approved: activeMobileReceipts.filter((r) => r.status === 'approved').length,
    rejected: activeMobileReceipts.filter((r) => r.status === 'rejected').length,
  };

  const pendingReceivedCount = receivedReceipts.filter(
    (r) => r.status === 'pending',
  ).length;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* ==================== MOBILE RECEIPTS VIEW (< sm) ==================== */}
      <div className="flex flex-col gap-3.5 sm:hidden">
        {/* Compact Contextual Action Bar */}
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-secondary-20/80 bg-secondary-10/55 px-3.5 py-2.5">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-primary-80">رسیدهای اکیپ</h3>
            <span className="block text-[11px] font-medium text-neutral-60 tabular-nums">
              {pendingReceivedCount > 0
                ? `${toPersianDigits(pendingReceivedCount)} رسید نیازمند بررسی شما`
                : 'تمام رسیدهای دریافتی بررسی شده‌اند'}
            </span>
          </div>
          <button
            type="button"
            disabled={!canRegisterPayments}
            onClick={onRegisterNewReceipt}
            className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] bg-gradient-to-b from-[#ffd966] to-[#f4b738] px-3.5 text-xs font-bold text-[#281e62] shadow-[0_3px_10px_rgba(40,30,98,0.12)] transition-all hover:brightness-105 active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="size-4" />
            <span>رسید جدید</span>
          </button>
        </div>

        {/* Direction Switcher: Received vs Sent */}
        <DongSegmentedSwitch
          options={[
            {
              id: 'received' as const,
              label: `دریافتی (${toPersianDigits(receivedReceipts.length)})`,
            },
            {
              id: 'sent' as const,
              label: `ارسالی (${toPersianDigits(sentReceipts.length)})`,
            },
          ]}
          value={mobileDirection}
          onChange={setMobileDirection}
          fullWidthMobile
          ariaLabel="نوع رسیدها"
        />

        {/* Horizontal Filter Chips with Counts */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              { id: 'all', label: 'همه' },
              { id: 'pending', label: 'در انتظار' },
              { id: 'approved', label: 'تأیید شده' },
              { id: 'rejected', label: 'رد شده' },
            ] as const
          ).map((chip) => {
            const isActive = activeMobileFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setActiveMobileFilter(chip.id)}
                className={`flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-secondary-70 bg-secondary-70 text-white'
                    : 'border-neutral-20 bg-white text-neutral-70'
                }`}
              >
                <span>{chip.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-neutral-10 text-neutral-60'
                  }`}
                >
                  {toPersianDigits(mobileCounts[chip.id])}
                </span>
              </button>
            );
          })}
        </div>

        {/* Mobile Receipt Cards */}
        {activeMobilePaginated.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/20 py-10 text-center text-caption text-neutral-50">
            رسیدی با این وضعیت وجود ندارد.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {activeMobilePaginated.map((receipt) => {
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
                      <div className="flex size-9.5 shrink-0 items-center justify-center rounded-full bg-primary-20/80 text-xs font-bold text-primary-80">
                        {counterpart.name[0]}
                      </div>
                      <div className="min-w-0">
                        <span className="block truncate text-caption font-bold text-primary-80">
                          {counterpart.name}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-neutral-50">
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
                        <span className="text-[11px] font-medium text-neutral-50">
                          تومان
                        </span>
                      </span>
                      {!isReceivedPending && (
                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            receipt.status === 'approved'
                              ? 'bg-success-10 text-success-60'
                              : receipt.status === 'rejected'
                                ? 'bg-danger-10 text-danger-50'
                                : 'bg-warning-10 text-warning-50'
                          }`}
                        >
                          {receipt.status === 'approved'
                            ? 'تأیید شده'
                            : receipt.status === 'rejected'
                              ? 'رد شده'
                              : 'در انتظار'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Compact Touch Action Row */}
                  {isReceivedPending ? (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenReceiptDetails(receipt)}
                        className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-neutral-20 bg-white px-3 text-[11px] font-medium text-neutral-70"
                      >
                        جزئیات
                      </button>
                      <div className="flex items-center gap-1.5">
                        {canReject && (
                          <button
                            type="button"
                            onClick={() => onRejectReceipt(receipt)}
                            className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-danger-30 bg-white px-3.5 text-[11px] font-bold text-danger-50 active:scale-97"
                          >
                            رد رسید
                          </button>
                        )}
                        {canApprove && (
                          <button
                            type="button"
                            onClick={() => onApproveReceipt(receipt)}
                            className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-success-50 px-3.5 text-[11px] font-bold text-white active:scale-97"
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
                              onClick={() => {
                                setConfirmDeleteId(null);
                                onDeleteReceipt(receipt);
                              }}
                              className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-danger-50 px-3 text-[11px] font-bold text-white active:scale-97"
                            >
                              تأیید حذف
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-neutral-20 bg-white px-2.5 text-[11px] font-medium text-neutral-70"
                            >
                              انصراف
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(receipt.id)}
                            className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-danger-30 bg-danger-10/40 px-3 text-[11px] font-bold text-danger-50 active:scale-97"
                          >
                            لغو و حذف
                          </button>
                        ))}
                      <button
                        type="button"
                        onClick={() => onOpenReceiptDetails(receipt)}
                        className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-neutral-20 bg-neutral-10/60 px-3.5 text-[11px] font-semibold text-primary-80 active:bg-secondary-10/40"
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

        <ReceiptPagination
          page={activeMobilePage}
          totalItems={activeMobileFiltered.length}
          onPageChange={setActiveMobilePage}
        />
      </div>

      {/* ==================== DESKTOP RECEIPTS VIEW (>= sm) ==================== */}
      {/* Top CTA Banner + Sent/Received Summary Cards */}
      <div className="hidden grid-cols-1 items-stretch gap-4 sm:grid lg:grid-cols-12">
        {/* CTA Banner (Right in RTL) */}
        <div className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-3xl bg-gradient-to-br from-[#018576] to-[#005249] p-6 text-white shadow-md lg:col-span-5">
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
            <h3 className="text-heading-5 font-bold text-white">
              پرداخت کرده‌اید؟ رسید را ثبت کنید
            </h3>
            <p className="text-caption leading-relaxed text-white/85">
              فیش یا رسید پرداخت را بارگذاری کنید تا گیرنده آن را بررسی و تأیید
              کند.
            </p>
          </div>

          <div className="relative z-10 flex items-center">
            <button
              type="button"
              disabled={!canRegisterPayments}
              onClick={onRegisterNewReceipt}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-gradient-to-b from-[#ffd966] to-[#f4b738] px-5 py-2.5 text-button-sm font-bold text-[#281e62] shadow-[0_4px_12px_rgba(0,0,0,0.16)] transition-all hover:brightness-105 active:scale-97 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Plus className="size-4" />
              ثبت رسید جدید
            </button>
          </div>
        </div>

        {/* Sent & Received Receipt Status Summary (Left in RTL) */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-7">
          <ReceiptSummaryGroup
            title="رسیدهای ارسالی"
            icon={<Coins className="size-4" />}
            receipts={sentReceipts}
            activeFilter={sentFilter}
            onSelectFilter={handleSentFilterChange}
          />
          <ReceiptSummaryGroup
            title="رسیدهای دریافتی"
            icon={<FileText className="size-4" />}
            receipts={receivedReceipts}
            activeFilter={receivedFilter}
            onSelectFilter={handleReceivedFilterChange}
          />
        </div>
      </div>

      {/* Two Columns Grid: Received (Right in RTL) + Sent (Left in RTL) */}
      <div className="hidden grid-cols-1 gap-5 sm:grid lg:grid-cols-2">
        {/* Column 1: Received Receipts */}
        <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
          <div>
            {/* Header with Title and Filters */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-20/70 pb-3.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <div className="flex size-7.5 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                  <FileCheck className="size-4" />
                </div>
                <h3 className="truncate text-sm font-bold text-primary-80 sm:text-base">
                  رسیدهای دریافتی
                </h3>
                <span className="shrink-0 rounded-full bg-secondary-10 px-2 py-0.5 text-[10px] font-bold text-secondary-70 tabular-nums">
                  {toPersianDigits(filteredReceived.length)} مورد
                </span>
              </div>

              <div className="shrink-0">
                <ReceiptFilterBar
                  active={receivedFilter}
                  onChange={handleReceivedFilterChange}
                />
              </div>
            </div>

            {/* List */}
            {paginatedReceived.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/20 py-10 text-center text-caption text-neutral-50">
                رسید دریافتی با این وضعیت وجود ندارد.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {paginatedReceived.map((receipt) => (
                  <div
                    key={receipt.id}
                    className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-neutral-20/75 bg-neutral-10/35 px-3.5 py-3 text-caption transition-colors hover:border-secondary-20 hover:bg-white sm:grid sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-3"
                  >
                    {/* Sender (RTL Start / Right) */}
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-20/80 text-xs font-bold text-primary-80">
                        {receipt.sender.name[0]}
                      </div>
                      <div className="min-w-0 text-start">
                        <span className="block truncate font-bold text-primary-80">
                          {receipt.sender.name}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-neutral-50">
                          {toPersianDigits(receipt.date)}
                          {receipt.time
                            ? ` • ${toPersianDigits(receipt.time)}`
                            : ''}
                        </span>
                      </div>
                    </div>

                    {/* Amount (Center Column) */}
                    <div className="min-w-[104px] text-end sm:text-center">
                      <span className="font-bold text-primary-80 tabular-nums">
                        {formatNumber(receipt.amount)}
                      </span>{' '}
                      <span className="text-[11px] font-medium text-neutral-50">
                        تومان
                      </span>
                    </div>

                    {/* Review result / Action (RTL End / Left): Approve first, then Reject, then Details */}
                    <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:ms-0">
                      {receipt.status === 'pending' &&
                      (receipt.canConfirm ?? true) &&
                      (receipt.canReject ?? true) ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onApproveReceipt(receipt)}
                            className="cursor-pointer rounded-[8px] bg-success-50 px-3 py-1.5 text-[11px] font-bold text-white shadow-2xs transition-all hover:bg-success-60 active:scale-97"
                          >
                            تأیید
                          </button>
                          <button
                            type="button"
                            onClick={() => onRejectReceipt(receipt)}
                            className="cursor-pointer rounded-[8px] border border-danger-30 bg-white px-3 py-1.5 text-[11px] font-bold text-danger-50 transition-all hover:bg-danger-10 active:scale-97"
                          >
                            رد
                          </button>
                        </>
                      ) : receipt.status === 'pending' ? (
                        <span className="rounded-full bg-warning-10 px-2.5 py-1 text-[11px] font-bold text-warning-50">
                          در انتظار
                        </span>
                      ) : receipt.status === 'approved' ? (
                        <span className="rounded-full bg-success-10 px-2.5 py-1 text-[11px] font-bold text-success-60">
                          تأیید کردید
                        </span>
                      ) : (
                        <span className="rounded-full bg-danger-10 px-2.5 py-1 text-[11px] font-bold text-danger-50">
                          {receipt.rawStatus === 'CANCELED'
                            ? 'لغو شده'
                            : 'رد کردید'}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenReceiptDetails(receipt)}
                        className="cursor-pointer rounded-[8px] border border-neutral-20 bg-white px-3 py-1.5 text-[11px] font-medium text-neutral-70 transition-colors hover:border-secondary-40 hover:bg-secondary-10/40 hover:text-primary-80"
                      >
                        جزئیات
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <ReceiptPagination
            page={safeReceivedPage}
            totalItems={filteredReceived.length}
            onPageChange={setReceivedPage}
          />
        </div>

        {/* Column 2: Sent Receipts */}
        <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
          <div>
            {/* Header with Title and Filters */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-20/70 pb-3.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <div className="flex size-7.5 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                  <Coins className="size-4" />
                </div>
                <h3 className="truncate text-sm font-bold text-primary-80 sm:text-base">
                  رسیدهای ارسالی
                </h3>
                <span className="shrink-0 rounded-full bg-secondary-10 px-2 py-0.5 text-[10px] font-bold text-secondary-70 tabular-nums">
                  {toPersianDigits(filteredSent.length)} مورد
                </span>
              </div>

              <div className="shrink-0">
                <ReceiptFilterBar
                  active={sentFilter}
                  onChange={handleSentFilterChange}
                />
              </div>
            </div>

            {/* List */}
            {paginatedSent.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/20 py-10 text-center text-caption text-neutral-50">
                رسید ارسالی با این وضعیت وجود ندارد.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {paginatedSent.map((receipt) => (
                  <div
                    key={receipt.id}
                    className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-neutral-20/75 bg-neutral-10/35 px-3.5 py-3 text-caption transition-colors hover:border-secondary-20 hover:bg-white sm:grid sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-3"
                  >
                    {/* Receiver (RTL Start / Right) */}
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-20/80 text-xs font-bold text-primary-80">
                        {receipt.receiver.name[0]}
                      </div>
                      <div className="min-w-0 text-start">
                        <span className="block truncate font-bold text-primary-80">
                          {receipt.receiver.name}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-neutral-50">
                          {toPersianDigits(receipt.date)}
                          {receipt.time
                            ? ` • ${toPersianDigits(receipt.time)}`
                            : ''}
                        </span>
                      </div>
                    </div>

                    {/* Amount (Center Column) */}
                    <div className="min-w-[104px] text-end sm:text-center">
                      <span className="font-bold text-primary-80 tabular-nums">
                        {formatNumber(receipt.amount)}
                      </span>{' '}
                      <span className="text-[11px] font-medium text-neutral-50">
                        تومان
                      </span>
                    </div>

                    {/* Status Badge & Details (RTL End / Left) */}
                    <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:ms-0">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          receipt.status === 'approved'
                            ? 'bg-success-10 text-success-60'
                            : receipt.status === 'rejected'
                              ? 'bg-danger-10 text-danger-50'
                              : 'bg-warning-10 text-warning-50'
                        }`}
                      >
                        {receipt.status === 'approved'
                          ? 'تأیید شده'
                          : receipt.status === 'rejected'
                            ? receipt.rawStatus === 'CANCELED'
                              ? 'لغو شده'
                              : 'رد شده'
                            : 'در انتظار'}
                      </span>

                      {onDeleteReceipt &&
                        (receipt.canDelete ?? receipt.status === 'pending') &&
                        (confirmDeleteId === receipt.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                onDeleteReceipt(receipt);
                              }}
                              className="cursor-pointer rounded-[8px] bg-danger-50 px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-danger-60"
                            >
                              تأیید حذف
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer rounded-[8px] border border-neutral-20 bg-white px-2.5 py-1.5 text-[11px] font-medium text-neutral-70"
                            >
                              انصراف
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(receipt.id)}
                            className="cursor-pointer rounded-[8px] border border-danger-30 bg-danger-10/40 px-2.5 py-1.5 text-[11px] font-bold text-danger-50 transition-colors hover:bg-danger-10"
                          >
                            لغو و حذف
                          </button>
                        ))}

                      <button
                        type="button"
                        onClick={() => onOpenReceiptDetails(receipt)}
                        className="cursor-pointer rounded-[8px] border border-neutral-20 bg-white px-3 py-1.5 text-[11px] font-medium text-neutral-70 transition-colors hover:border-secondary-40 hover:bg-secondary-10/40 hover:text-primary-80"
                      >
                        جزئیات
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <ReceiptPagination
            page={safeSentPage}
            totalItems={filteredSent.length}
            onPageChange={setSentPage}
          />
        </div>
      </div>
    </div>
  );
};
