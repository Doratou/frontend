import { SegmentedSwitch } from '@/components/custom/segmented-switch';
import { toPersianDigits } from '@/utils/format';
import type { ApiSettlementDirectionCounts } from '../../api/dong-api';
import type { Receipt, ReceiptTabFilter } from '../../types';
import { computeReceiptCounts } from './receipt-filters';

const BASE_FILTER_OPTIONS: { id: ReceiptTabFilter; label: string }[] = [
  { id: 'all', label: 'همه' },
  { id: 'pending', label: 'در انتظار' },
  { id: 'approved', label: 'تأیید شده' },
  { id: 'rejected', label: 'رد شده' },
];

const CANCELED_FILTER_OPTION: { id: ReceiptTabFilter; label: string } = {
  id: 'canceled',
  label: 'لغو شده',
};

const FILTER_OPTIONS_WITH_CANCELED: { id: ReceiptTabFilter; label: string }[] =
  [...BASE_FILTER_OPTIONS, CANCELED_FILTER_OPTION];

export function ReceiptFilterBar({
  active,
  showCanceled = false,
  onChange,
}: {
  active: ReceiptTabFilter;
  showCanceled?: boolean;
  onChange: (filter: ReceiptTabFilter) => void;
}) {
  const options =
    showCanceled || active === 'canceled'
      ? FILTER_OPTIONS_WITH_CANCELED
      : BASE_FILTER_OPTIONS;

  return (
    <SegmentedSwitch
      options={options}
      value={active}
      onChange={onChange}
      size="sm"
      mobileLayout="wrap"
      ariaLabel="فیلتر وضعیت رسیدها"
    />
  );
}

interface ReceiptSummaryGroupProps {
  title: string;
  icon: React.ReactNode;
  receipts: Receipt[];
  counts?: ApiSettlementDirectionCounts;
  activeFilter: ReceiptTabFilter;
  onSelectFilter: (filter: ReceiptTabFilter) => void;
}

export function ReceiptSummaryGroup({
  title,
  icon,
  receipts,
  counts,
  activeFilter,
  onSelectFilter,
}: ReceiptSummaryGroupProps) {
  const resolved = computeReceiptCounts(receipts, counts);
  const showCanceled = resolved.canceled > 0 || activeFilter === 'canceled';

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
      count: resolved.pending,
      boxClass:
        'border-warning-30/80 bg-warning-10/60 text-neutral-70 hover:bg-warning-10',
      activeRingClass: 'ring-2 ring-warning-40/60',
      countClass: 'text-warning-60',
    },
    {
      status: 'approved',
      label: 'تأیید شده',
      count: resolved.approved,
      boxClass:
        'border-success-30/80 bg-success-10/60 text-neutral-70 hover:bg-success-10',
      activeRingClass: 'ring-2 ring-success-40/60',
      countClass: 'text-success-60',
    },
    {
      status: 'rejected',
      label: 'رد شده',
      count: resolved.rejected,
      boxClass:
        'border-danger-30/80 bg-danger-10/60 text-neutral-70 hover:bg-danger-10',
      activeRingClass: 'ring-2 ring-danger-30/70',
      countClass: 'text-danger-50',
    },
    ...(showCanceled
      ? [
          {
            status: 'canceled' as const,
            label: 'لغو شده',
            count: resolved.canceled,
            boxClass:
              'border-neutral-30/90 bg-neutral-10/80 text-neutral-70 hover:bg-neutral-20/70',
            activeRingClass: 'ring-2 ring-neutral-40/70',
            countClass: 'text-neutral-70',
          },
        ]
      : []),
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
          کل: {toPersianDigits(resolved.all)} مورد
        </span>
      </div>

      <div
        className={`grid gap-2 ${showCanceled ? 'grid-cols-4' : 'grid-cols-3'}`}
      >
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
