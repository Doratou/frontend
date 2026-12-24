import {
  Check,
  ChevronLeft,
  Crown,
  Filter,
  LayoutGrid,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import {
  DEFAULT_ADMIN_GROUP_FILTERS,
  type AdminGroupFilters,
  type AdminGroupMemberRange,
  type AdminGroupPlan,
  type AdminGroupTab,
} from '../types';
import { AdminGroupsDateFilter } from './AdminGroupsDateFilter';

const STATUS_BUTTONS: readonly {
  value: AdminGroupTab;
  label: string;
}[] = [
  { value: 'ALL', label: 'همه' },
  { value: 'ACTIVE', label: 'فعال' },
  { value: 'SETTLING', label: 'در حال تسویه' },
  { value: 'ARCHIVED', label: 'آرشیو شده' },
];

const PLAN_CARDS: readonly {
  value: 'ALL' | AdminGroupPlan;
  label: string;
  sublabel?: string;
}[] = [
  { value: 'ALL', label: 'همه اکیپ‌ها' },
  { value: 'PREMIUM', label: 'پریمیوم', sublabel: 'اکیپ‌های ویژه' },
  { value: 'FREE', label: 'عادی', sublabel: 'اکیپ‌های عمومی' },
];

const MEMBER_BUTTONS: readonly {
  value: AdminGroupMemberRange;
  label: string;
  showIcon: boolean;
}[] = [
  { value: 'ALL', label: 'همه', showIcon: false },
  { value: '1-5', label: '۱ تا ۵ نفر', showIcon: true },
  { value: '6-10', label: '۶ تا ۱۰ نفر', showIcon: true },
  { value: '11+', label: 'بیش از ۱۰ نفر', showIcon: true },
];

export function AdminGroupsFilterPanel({
  draft,
  setDraft,
  draftTab,
  setDraftTab,
  showStatusSection,
  previewCount,
  onApply,
  onCancel,
}: {
  draft: AdminGroupFilters;
  setDraft: React.Dispatch<React.SetStateAction<AdminGroupFilters>>;
  draftTab: AdminGroupTab;
  setDraftTab: React.Dispatch<React.SetStateAction<AdminGroupTab>>;
  showStatusSection: boolean;
  previewCount: number | undefined;
  onApply: () => void;
  onCancel: () => void;
}) {
  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-primary-20/60 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-primary-70" aria-hidden="true" />
          <h3 className="text-[13px] font-bold text-primary-80">
            فیلتر اکیپ‌ها
          </h3>
          {previewCount !== undefined && (
            <span className="inline-flex h-5 items-center rounded-full bg-neutral-10 px-2 text-[10.5px] font-semibold text-neutral-60 tabular-nums">
              {formatNumber(previewCount)} نتیجه
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setDraft(DEFAULT_ADMIN_GROUP_FILTERS);
              if (showStatusSection) setDraftTab('ALL');
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-1.5 py-1 text-[11px] font-semibold text-primary-60 transition-colors hover:bg-primary-10/60 hover:text-primary-80"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>پاک کردن همه</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            aria-label="بستن"
            className="flex size-6.5 cursor-pointer items-center justify-center rounded-lg text-neutral-50 transition-colors hover:bg-neutral-10 hover:text-primary-80"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-3 px-4 py-3">
        {/* Status section (mobile only; desktop uses header SegmentedSwitch) */}
        {showStatusSection && (
          <fieldset className="flex flex-col gap-1.5">
            <legend className="text-[11.5px] font-bold text-primary-80">
              وضعیت اکیپ
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_BUTTONS.map((option) => {
                const isSelected = draftTab === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDraftTab(option.value)}
                    className={cn(
                      'inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors',
                      isSelected
                        ? 'border-primary-70 bg-primary-70 text-white shadow-xs'
                        : 'border-neutral-20 bg-white text-neutral-70 hover:border-primary-30 hover:bg-primary-10/25',
                    )}
                  >
                    {isSelected && (
                      <Check className="size-3 shrink-0" aria-hidden="true" />
                    )}
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Plan cards */}
        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-[11.5px] font-bold text-primary-80">
            نوع اکیپ
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {PLAN_CARDS.map((card) => {
              const isSelected = draft.plan === card.value;
              return (
                <button
                  key={card.value}
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, plan: card.value }))
                  }
                  className={cn(
                    'flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-center transition-colors sm:h-12 sm:flex-row sm:gap-1.5 sm:px-2 sm:py-0 sm:text-start',
                    isSelected
                      ? 'border-primary-60 bg-primary-10/60 text-primary-80 shadow-[0_1px_2px_rgba(58,53,135,0.06)]'
                      : 'border-neutral-20 bg-white text-neutral-70 hover:border-primary-30 hover:bg-primary-10/25',
                  )}
                >
                  {card.value === 'ALL' ? (
                    <LayoutGrid
                      className="size-4 shrink-0 text-primary-60"
                      aria-hidden="true"
                    />
                  ) : card.value === 'PREMIUM' ? (
                    <Crown
                      className="size-4 shrink-0 text-amber-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <Users
                      className="size-4 shrink-0 text-neutral-50"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex min-w-0 flex-col leading-tight">
                    <span className="truncate text-[11.5px] font-bold text-primary-80">
                      {card.label}
                    </span>
                    {card.sublabel && (
                      <span className="hidden truncate text-[10px] font-medium text-neutral-50 sm:block">
                        {card.sublabel}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Member range */}
        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-[11.5px] font-bold text-primary-80">
            تعداد اعضا
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {MEMBER_BUTTONS.map((option) => {
              const isSelected = draft.memberRange === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      memberRange: option.value,
                    }))
                  }
                  className={cn(
                    'inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors',
                    isSelected
                      ? 'border-primary-60 bg-primary-10/60 text-primary-80'
                      : 'border-neutral-20 bg-white text-neutral-70 hover:border-primary-30 hover:bg-primary-10/25',
                  )}
                >
                  {option.showIcon && (
                    <Users
                      className={cn(
                        'size-3 shrink-0',
                        isSelected ? 'text-primary-60' : 'text-neutral-50',
                      )}
                      aria-hidden="true"
                    />
                  )}
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <AdminGroupsDateFilter draft={draft} setDraft={setDraft} />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-primary-20/60 px-4 py-3">
        <Button
          type="button"
          size="md"
          onClick={onApply}
          className="h-9.5 flex-1 gap-1 rounded-xl bg-primary-70 px-4 text-xs font-bold text-white hover:bg-primary-80 md:h-8.5 md:flex-none"
        >
          <span>
            {previewCount === undefined
              ? 'اعمال فیلترها'
              : `نمایش ${formatNumber(previewCount)} نتیجه`}
          </span>
          <ChevronLeft className="size-3.5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onCancel}
          className="h-9.5 rounded-xl border-neutral-20 px-4 text-xs font-semibold text-neutral-70 hover:bg-neutral-10 md:h-8.5"
        >
          انصراف
        </Button>
      </div>
    </>
  );
}
