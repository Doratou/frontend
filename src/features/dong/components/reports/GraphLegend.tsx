import React from 'react';
import { Check, EyeOff, RotateCcw } from 'lucide-react';
import { toPersianDigits } from '@/utils/format';
import type { EdgeCategory } from '../debt-flow/graph-display-options';

interface GraphLegendProps {
  graphType: 'full' | 'simplified';
  hasConfirmedSettlements: boolean;
  hasFormerMembers: boolean;
  variant: 'mobile' | 'desktop';
  visibleCategories?: Record<EdgeCategory, boolean>;
  categoryCounts?: Record<EdgeCategory, number>;
  onToggleCategory?: (category: EdgeCategory) => void;
  onResetCategories?: () => void;
}

interface LegendItemConfig {
  id: EdgeCategory;
  label: string;
  swatchClass: string;
  activeClass: string;
  visible: boolean;
}

export const GraphLegend: React.FC<GraphLegendProps> = ({
  graphType,
  hasConfirmedSettlements,
  hasFormerMembers,
  variant,
  visibleCategories,
  categoryCounts,
  onToggleCategory,
  onResetCategories,
}) => {
  const lineW = variant === 'mobile' ? 'w-4' : 'w-5';
  const isInteractive = Boolean(visibleCategories && onToggleCategory);

  const items: LegendItemConfig[] = [
    {
      id: 'my_payment',
      label: 'پرداخت‌های شما',
      swatchClass: `h-0.5 ${lineW} rounded bg-danger-50`,
      activeClass: 'border-danger-30/90 bg-[#fff5f6] text-danger-60',
      visible: true,
    },
    {
      id: 'member_payment',
      label: 'پرداخت بین اعضا',
      swatchClass: `h-0.5 ${lineW} rounded bg-secondary-70`,
      activeClass: 'border-secondary-30 bg-secondary-10/65 text-secondary-80',
      visible: true,
    },
    {
      id: 'confirmed_settlement',
      label: 'تسویه‌های تأییدشده',
      swatchClass: `${lineW} border-t-2 border-dashed border-[#16a34a]`,
      activeClass: 'border-[#86efac] bg-[#f0fdf4] text-[#15803d]',
      visible: graphType === 'full' && hasConfirmedSettlements,
    },
    {
      id: 'former_member',
      label: 'اعضای خارج‌شده',
      swatchClass: `h-0.5 ${lineW} rounded bg-[#9ca3af]`,
      activeClass: 'border-[#d1d5db] bg-[#f3f4f6] text-[#4b5563]',
      visible: graphType === 'full' && hasFormerMembers,
    },
  ];

  const activeItems = items.filter((item) => item.visible);
  const hasHiddenCategory =
    Boolean(visibleCategories) &&
    activeItems.some(
      (item) => visibleCategories && !visibleCategories[item.id],
    );

  return (
    <div
      className={
        variant === 'mobile'
          ? 'flex shrink-0 flex-wrap items-center justify-center gap-1.5 border-t border-neutral-20/80 bg-white px-3 py-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] text-[11px]'
          : 'flex flex-wrap items-center justify-center gap-2 pt-3.5 text-[11px]'
      }
    >
      {activeItems.map((item) => {
        const isChecked = visibleCategories ? visibleCategories[item.id] : true;
        const count = categoryCounts?.[item.id];

        if (!isInteractive) {
          return (
            <div
              key={item.id}
              className="flex items-center gap-1.5 font-medium text-neutral-60"
            >
              <span className={item.swatchClass} />
              <span>{item.label}</span>
            </div>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={isChecked}
            onClick={() => onToggleCategory?.(item.id)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border font-bold transition-all focus-visible:outline-2 focus-visible:outline-ring ${
              variant === 'mobile' ? 'min-h-8 px-2.5 py-1' : 'px-3 py-1'
            } ${
              isChecked
                ? `${item.activeClass} shadow-2xs`
                : 'border-neutral-20 bg-white text-neutral-50 opacity-60 hover:opacity-90'
            }`}
          >
            {isChecked ? (
              <Check className="size-3 shrink-0" />
            ) : (
              <EyeOff className="size-3 shrink-0" />
            )}
            <span className={item.swatchClass} />
            <span className={isChecked ? '' : 'line-through'}>
              {item.label}
            </span>
            {typeof count === 'number' && (
              <span
                className={`rounded-full px-1.5 py-px text-[10px] font-extrabold tabular-nums ${
                  isChecked
                    ? 'bg-black/[0.07]'
                    : 'bg-neutral-10 text-neutral-60'
                }`}
              >
                {toPersianDigits(count)}
              </span>
            )}
          </button>
        );
      })}

      {hasHiddenCategory && onResetCategories && (
        <button
          type="button"
          onClick={onResetCategories}
          className={`inline-flex cursor-pointer items-center gap-1 rounded-full border border-neutral-20 bg-neutral-10 font-bold text-neutral-70 transition-colors hover:bg-neutral-20/60 focus-visible:outline-2 focus-visible:outline-ring ${
            variant === 'mobile' ? 'min-h-8 px-2.5 py-1' : 'px-2.5 py-1'
          }`}
        >
          <RotateCcw className="size-3" />
          <span>نمایش همه</span>
        </button>
      )}
    </div>
  );
};
