import { useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  Crown,
  Filter,
  LayoutGrid,
  RotateCcw,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { PersianDatePicker } from '@/components/custom/persian-picker';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import {
  DEFAULT_ADMIN_GROUP_FILTERS,
  type AdminGroupFilters,
  type AdminGroupMemberRange,
  type AdminGroupPlan,
  type AdminGroupRecord,
  type AdminGroupTab,
} from '../types';
import {
  DATE_FILTER_OPTIONS,
  countActiveFilters,
  filterAdminGroups,
} from '../utils';

export interface AdminGroupsFilterPopoverProps {
  filters: AdminGroupFilters;
  groups: AdminGroupRecord[];
  activeTab: AdminGroupTab;
  onTabChange?: (nextTab: AdminGroupTab) => void;
  searchQuery: string;
  onApply: (next: AdminGroupFilters) => void;
}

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

function FilterPanelContent({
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
  previewCount: number;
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
          <span className="inline-flex h-5 items-center rounded-full bg-neutral-10 px-2 text-[10.5px] font-semibold text-neutral-60 tabular-nums">
            {formatNumber(previewCount)} نتیجه
          </span>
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

        {/* Quick date presets + custom PersianDatePicker range */}
        <div className="flex flex-col gap-2.5">
          <fieldset className="flex flex-col gap-1.5">
            <legend className="text-[11.5px] font-bold text-primary-80">
              میانبرهای سریع
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {DATE_FILTER_OPTIONS.map((option) => {
                const isSelected = draft.dateRange === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        dateRange: option.value,
                        createdFrom: null,
                        createdTo: null,
                      }))
                    }
                    className={cn(
                      'inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors',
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

          <div className="flex items-center gap-2">
            <span className="shrink-0 text-[11px] font-medium text-neutral-60">
              یا انتخاب بازه زمانی دلخواه:
            </span>
            <div className="h-px flex-1 bg-primary-20/70" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <PersianDatePicker
              label="از تاریخ"
              containerClassName="gap-1 [&_label]:text-[11px] [&_label]:font-semibold [&_label]:text-neutral-70"
              value={draft.createdFrom}
              onValueChange={(next) =>
                setDraft((prev) => ({
                  ...prev,
                  createdFrom: next,
                  dateRange: next || prev.createdTo ? 'CUSTOM' : 'ALL',
                }))
              }
              max={draft.createdTo ?? undefined}
              showHolidays={false}
              renderTrigger={({ formattedValue, open: pickerOpen }) => (
                <button
                  type="button"
                  className={cn(
                    'flex h-8.5 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-white px-2.5 text-[11.5px] font-medium tabular-nums transition-colors',
                    pickerOpen
                      ? 'border-primary-60 ring-2 ring-primary-20/60'
                      : 'border-primary-20 hover:border-primary-40',
                    formattedValue ? 'text-primary-80' : 'text-neutral-50',
                  )}
                >
                  <span dir="ltr" className="truncate">
                    {formattedValue || '۱۴۰۵ / ۰۱ / ۰۱'}
                  </span>
                  <CalendarDays
                    className="size-3.5 shrink-0 text-primary-60"
                    aria-hidden="true"
                  />
                </button>
              )}
            />

            <PersianDatePicker
              label="تا تاریخ"
              containerClassName="gap-1 [&_label]:text-[11px] [&_label]:font-semibold [&_label]:text-neutral-70"
              value={draft.createdTo}
              onValueChange={(next) =>
                setDraft((prev) => ({
                  ...prev,
                  createdTo: next,
                  dateRange: prev.createdFrom || next ? 'CUSTOM' : 'ALL',
                }))
              }
              min={draft.createdFrom ?? undefined}
              showHolidays={false}
              renderTrigger={({ formattedValue, open: pickerOpen }) => (
                <button
                  type="button"
                  className={cn(
                    'flex h-8.5 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-white px-2.5 text-[11.5px] font-medium tabular-nums transition-colors',
                    pickerOpen
                      ? 'border-primary-60 ring-2 ring-primary-20/60'
                      : 'border-primary-20 hover:border-primary-40',
                    formattedValue ? 'text-primary-80' : 'text-neutral-50',
                  )}
                >
                  <span dir="ltr" className="truncate">
                    {formattedValue || '۱۴۰۵ / ۱۰ / ۳۰'}
                  </span>
                  <CalendarDays
                    className="size-3.5 shrink-0 text-primary-60"
                    aria-hidden="true"
                  />
                </button>
              )}
            />
          </div>

          <p className="text-[10.5px] font-medium text-neutral-50">
            می‌توانید هر بازه‌ای را به صورت شمسی انتخاب کنید.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-primary-20/60 px-4 py-3">
        <Button
          type="button"
          size="md"
          onClick={onApply}
          className="h-9.5 flex-1 gap-1 rounded-xl bg-primary-70 px-4 text-xs font-bold text-white hover:bg-primary-80 md:h-8.5 md:flex-none"
        >
          <span>نمایش {formatNumber(previewCount)} نتیجه</span>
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

export function AdminGroupsFilterPopover({
  filters,
  groups,
  activeTab,
  onTabChange,
  searchQuery,
  onApply,
}: AdminGroupsFilterPopoverProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<AdminGroupFilters>(filters);
  const [draftTab, setDraftTab] = useState<AdminGroupTab>(activeTab);

  const effectiveTab = isMobile ? draftTab : activeTab;
  const activeCount =
    countActiveFilters(filters) + (isMobile && activeTab !== 'ALL' ? 1 : 0);
  const previewCount = filterAdminGroups(
    groups,
    effectiveTab,
    searchQuery,
    draft,
  ).length;

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDraft(filters);
      setDraftTab(activeTab);
    }
    setOpen(nextOpen);
  };

  const handleApply = () => {
    onApply(draft);
    if (isMobile && onTabChange && draftTab !== activeTab) {
      onTabChange(draftTab);
    }
    setOpen(false);
  };

  if (isMobile) {
    return (
      <>
        <button
          type="button"
          onClick={() => handleOpenChange(true)}
          className={cn(
            'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-colors',
            activeCount > 0
              ? 'border-primary-60 bg-primary-10/70 text-primary-80'
              : 'border-neutral-20 bg-white text-primary-80 hover:bg-primary-10/40',
          )}
        >
          <SlidersHorizontal
            className="size-3.5 text-primary-60"
            aria-hidden="true"
          />
          <span>فیلترها</span>
          {activeCount > 0 && (
            <span className="grid size-4.5 place-items-center rounded-full bg-primary-70 text-[10px] font-bold text-white tabular-nums">
              {formatNumber(activeCount)}
            </span>
          )}
        </button>

        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogContent className="fixed inset-x-0 top-auto bottom-0 max-h-[88dvh] w-full max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-t-3xl rounded-b-none border-x-0 border-b-0 border-primary-20 bg-white p-0 shadow-[0_-12px_36px_rgba(35,31,94,0.16)]">
            <DialogTitle className="sr-only">فیلتر اکیپ‌ها</DialogTitle>
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1 w-10 rounded-full bg-primary-20" />
            </div>
            <FilterPanelContent
              draft={draft}
              setDraft={setDraft}
              draftTab={draftTab}
              setDraftTab={setDraftTab}
              showStatusSection={Boolean(onTabChange)}
              previewCount={previewCount}
              onApply={handleApply}
              onCancel={() => setOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger
        className={cn(
          'inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border bg-white px-3 text-button-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60',
          open || activeCount > 0
            ? 'border-primary-60 bg-primary-10/60 text-primary-80'
            : 'border-primary-30 text-primary-80 hover:bg-primary-10/40',
        )}
      >
        <SlidersHorizontal
          className="size-4 text-primary-60"
          aria-hidden="true"
        />
        <span>فیلتر</span>
        {activeCount > 0 && (
          <span className="grid size-5 place-items-center rounded-full bg-primary-70 text-[11px] font-bold text-white tabular-nums">
            {formatNumber(activeCount)}
          </span>
        )}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner
          sideOffset={8}
          align="end"
          collisionPadding={12}
          className="z-50"
        >
          <Popover.Popup
            dir="rtl"
            className="w-[440px] max-w-[calc(100vw-1.5rem)] rounded-2xl border border-primary-30/80 bg-white text-foreground shadow-[0_14px_34px_-10px_rgba(35,31,94,0.18)] outline-hidden"
          >
            <FilterPanelContent
              draft={draft}
              setDraft={setDraft}
              draftTab={draftTab}
              setDraftTab={setDraftTab}
              showStatusSection={false}
              previewCount={previewCount}
              onApply={handleApply}
              onCancel={() => setOpen(false)}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
