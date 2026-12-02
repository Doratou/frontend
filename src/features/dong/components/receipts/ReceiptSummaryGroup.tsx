import React from 'react';
import { toPersianDigits } from '@/utils/format';
import type { Receipt } from '../../types';
import { DongSegmentedSwitch } from '../DongSegmentedSwitch';

export type ReceiptTabFilter = 'all' | 'approved' | 'rejected' | 'pending';

export const RECEIPTS_PAGE_SIZE = 5;

const FILTER_OPTIONS: { id: ReceiptTabFilter; label: string }[] = [
  { id: 'all', label: 'همه' },
  { id: 'pending', label: 'در انتظار' },
  { id: 'approved', label: 'تأیید شده' },
  { id: 'rejected', label: 'رد شده' },
];

const STATUS_PRIORITY: Record<Receipt['status'], number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
};

export function sortPendingFirst(items: Receipt[]): Receipt[] {
  return [...items].sort(
    (a, b) => STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status],
  );
}

export function ReceiptFilterBar({
  active,
  onChange,
}: {
  active: ReceiptTabFilter;
  onChange: (filter: ReceiptTabFilter) => void;
}) {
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

interface ReceiptSummaryGroupProps {
  title: string;
  icon: React.ReactNode;
  receipts: Receipt[];
  activeFilter: ReceiptTabFilter;
  onSelectFilter: (filter: ReceiptTabFilter) => void;
}

export function ReceiptSummaryGroup({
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
    status: Exclude<ReceiptTabFilter, 'all'>;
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
      countClass: 'text-warning-60',
    },
    {
      status: 'approved',
      label: 'تأیید شده',
      count: approvedCount,
      boxClass:
        'border-success-30/80 bg-success-10/60 text-neutral-70 hover:bg-success-10',
      activeRingClass: 'ring-2 ring-success-40/60',
      countClass: 'text-success-60',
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
          <h3 className="text-caption font-bold text-primary-80">{title}</h3>
        </div>
        <span className="text-[11px] font-medium text-neutral-60 tabular-nums">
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
              onClick={() => onSelectFilter(isSelected ? 'all' : box.status)}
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
