import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { formatNumber, toEnglishDigits, toPersianDigits } from '@/utils/format';
import type { DongMember, SplitMethod } from '../../types';
import { round2 } from './expense-split-utils';

interface ExpenseSplitControlProps {
  member: DongMember;
  splitMethod: SplitMethod;
  percentages: Record<string, number>;
  percentDrafts: Record<string, string>;
  weights: Record<string, number>;
  customAmounts: Record<string, number>;
  onChangePercentDraft: (memberId: string, value: string | null) => void;
  onChangePercent: (memberId: string, value: number) => void;
  onChangeWeight: (memberId: string, value: number) => void;
  onChangeCustomAmount: (memberId: string, value: number) => void;
}

export const ExpenseSplitControl: React.FC<ExpenseSplitControlProps> = ({
  member,
  splitMethod,
  percentages,
  percentDrafts,
  weights,
  customAmounts,
  onChangePercentDraft,
  onChangePercent,
  onChangeWeight,
  onChangeCustomAmount,
}) => {
  const memberId = member.id;
  const memberPercent = percentages[memberId] || 0;
  const memberWeight = weights[memberId] ?? 1;

  if (splitMethod === 'percentage') {
    return (
      <div className="relative flex h-11 w-21 shrink-0 items-center md:h-8 md:w-[78px]">
        <input
          type="text"
          inputMode="decimal"
          aria-label={`درصد سهم ${member.name}`}
          value={percentDrafts[memberId] ?? String(memberPercent)}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const raw = toEnglishDigits(e.target.value).replace(/[^0-9.]/g, '');
            const firstDot = raw.indexOf('.');
            const normalized =
              firstDot >= 0
                ? `${raw.slice(0, firstDot + 1)}${raw
                    .slice(firstDot + 1)
                    .replace(/\./g, '')
                    .slice(0, 2)}`
                : raw;
            onChangePercentDraft(memberId, normalized);
            const num =
              normalized === '' || normalized === '.'
                ? 0
                : Math.min(100, Number(normalized) || 0);
            onChangePercent(memberId, round2(num));
          }}
          onBlur={() => onChangePercentDraft(memberId, null)}
          className="h-full w-full rounded-lg border border-neutral-30 bg-white py-1 ps-6 pe-2 text-center text-(length:--text-input-mobile) font-bold text-primary-80 tabular-nums focus:border-secondary-60 focus-visible:outline-2 focus-visible:outline-ring md:text-xs"
        />
        <span className="pointer-events-none absolute start-2 text-[11px] font-bold text-neutral-60">
          ٪
        </span>
      </div>
    );
  }

  if (splitMethod === 'weight') {
    return (
      <div className="inline-grid h-11 w-27 shrink-0 grid-cols-[34px_1fr_34px] items-center overflow-hidden rounded-lg border border-neutral-30 bg-white md:h-8 md:w-24 md:grid-cols-[28px_1fr_28px]">
        <button
          type="button"
          disabled={memberWeight <= 1}
          onClick={() =>
            onChangeWeight(memberId, Math.max(1, memberWeight - 1))
          }
          aria-label={`کاهش وزن ${member.name}`}
          className="flex h-full cursor-pointer items-center justify-center border-e border-neutral-20/80 text-neutral-70 transition-colors hover:bg-neutral-10 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Minus className="size-3.5" />
        </button>
        <input
          type="text"
          inputMode="numeric"
          value={String(memberWeight)}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const val = Math.max(
              1,
              Number(toEnglishDigits(e.target.value).replace(/[^0-9]/g, '')) ||
                1,
            );
            onChangeWeight(memberId, val);
          }}
          aria-label={`وزن سهم ${member.name}`}
          className="h-full w-full min-w-0 bg-transparent text-center text-(length:--text-input-mobile) font-bold text-primary-80 tabular-nums focus-visible:outline-2 focus-visible:outline-ring md:text-xs"
        />
        <button
          type="button"
          onClick={() => onChangeWeight(memberId, memberWeight + 1)}
          aria-label={`افزایش وزن ${member.name}`}
          className="flex h-full cursor-pointer items-center justify-center border-s border-neutral-20/80 text-secondary-70 transition-colors hover:bg-secondary-10/60 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Plus className="size-3.5" />
        </button>
      </div>
    );
  }

  if (splitMethod === 'amount') {
    return (
      <input
        type="text"
        inputMode="numeric"
        aria-label={`مبلغ سهم ${member.name}`}
        value={formatNumber(customAmounts[memberId] || 0)}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          const raw =
            Number(toEnglishDigits(e.target.value).replace(/[^0-9]/g, '')) || 0;
          onChangeCustomAmount(memberId, raw);
        }}
        className="h-11 w-24 shrink-0 rounded-lg border border-neutral-30 bg-white px-2 py-1 text-center text-(length:--text-input-mobile) font-bold text-primary-80 tabular-nums focus:border-secondary-60 focus-visible:outline-2 focus-visible:outline-ring md:h-8 md:w-27 md:text-xs"
      />
    );
  }

  return null;
};

interface PercentageHelperBarProps {
  totalPercentage: number;
  remainingPercentage: number;
  onFillRemaining: () => void;
  onDistributeEqual: () => void;
  onClear: () => void;
}

export const PercentageHelperBar: React.FC<PercentageHelperBarProps> = ({
  totalPercentage,
  remainingPercentage,
  onFillRemaining,
  onDistributeEqual,
  onClear,
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-secondary-20/70 bg-secondary-10/35 px-2.5 py-2 text-[11px]">
    <span
      className={`font-bold tabular-nums ${
        Math.abs(remainingPercentage) < 0.01
          ? 'text-success-60'
          : remainingPercentage < 0
            ? 'text-danger-50'
            : 'text-neutral-60'
      }`}
    >
      {Math.abs(remainingPercentage) < 0.01
        ? 'جمع درصدها دقیقاً ۱۰۰٪ است'
        : remainingPercentage > 0
          ? `${toPersianDigits(remainingPercentage)}٪ باقیمانده`
          : `${toPersianDigits(Math.abs(remainingPercentage))}٪ بیشتر از ۱۰۰٪`}
    </span>
    <div className="flex flex-wrap items-center gap-1.5">
      {remainingPercentage > 0.01 && (
        <button
          type="button"
          onClick={onFillRemaining}
          className="cursor-pointer rounded-md bg-secondary-70 px-2 py-1 font-bold text-white transition-colors hover:bg-secondary-80"
        >
          تکمیل باقیمانده
        </button>
      )}
      <button
        type="button"
        onClick={onDistributeEqual}
        className="cursor-pointer rounded-md border border-secondary-30 bg-white px-2 py-1 font-bold text-secondary-80 transition-colors hover:bg-secondary-10"
      >
        توزیع مساوی
      </button>
      {totalPercentage > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="cursor-pointer rounded-md border border-neutral-20 bg-white px-2 py-1 font-medium text-neutral-60 transition-colors hover:bg-neutral-10"
        >
          صفر کردن
        </button>
      )}
    </div>
  </div>
);
