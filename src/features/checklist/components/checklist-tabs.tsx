import { useMemo } from 'react';
import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import { CHECKLIST_TABS } from '@/features/checklist/config';
import { checklistTabId } from '@/features/checklist/utils';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import type { ChecklistTab } from '@/features/checklist/types';

interface ChecklistTabsProps {
  value: ChecklistTab;
  counts: Record<ChecklistTab, number>;
  groupItemCount: number;
  onChange: (tab: ChecklistTab) => void;
  panelId: string;
  hidePersonalScope?: boolean;
}

const MOBILE_GROUP_SUB_TABS: readonly {
  value: Exclude<ChecklistTab, 'personal'>;
  label: string;
}[] = [
  { value: 'all', label: 'همه' },
  { value: 'unclaimed', label: 'منتظر برداشت' },
  { value: 'claimed', label: 'برداشته‌شده' },
  { value: 'mine', label: 'آیتم‌های من' },
];

export function ChecklistTabs({
  value,
  counts,
  groupItemCount,
  onChange,
  panelId,
  hidePersonalScope = false,
}: ChecklistTabsProps) {
  const options = useMemo<SegmentedOption<ChecklistTab>[]>(
    () =>
      CHECKLIST_TABS.filter((tab) => !hidePersonalScope || tab.value !== 'mine').map((tab) => ({
        id: tab.value,
        label: `${tab.label} (${formatNumber(counts[tab.value])})`,
        domId: checklistTabId(tab.value),
        controls: panelId,
      })),
    [counts, hidePersonalScope, panelId],
  );

  const mobileCategoryOptions = useMemo<
    SegmentedOption<'group' | 'personal'>[]
  >(
    () => [
      {
        id: 'group',
        label: `آیتم‌های گروهی (${formatNumber(groupItemCount)})`,
      },
      {
        id: 'personal',
        label: `لوازم شخصی (${formatNumber(counts.personal)})`,
        domId: checklistTabId('personal'),
        controls: panelId,
      },
    ],
    [counts.personal, groupItemCount, panelId],
  );

  const mobileCategory: 'group' | 'personal' =
    value === 'personal' ? 'personal' : 'group';

  return (
    <>
      {/* Mobile 2-Level Category Switch + Sub-Pills (< sm) */}
      <div className="flex flex-col gap-2.5 sm:hidden">
        <SegmentedSwitch
          options={mobileCategoryOptions}
          value={mobileCategory}
          onChange={(next) =>
            onChange(next === 'personal' ? 'personal' : 'all')
          }
          size="sm"
          equalGrid
          fullWidth
          ariaLabel="دسته‌بندی چک‌لیست"
        />

        {mobileCategory === 'group' && (
          <div
            role="tablist"
            aria-label="فیلتر آیتم‌های گروهی"
            className="flex [scrollbar-width:none] items-center gap-1.5 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden"
          >
            {MOBILE_GROUP_SUB_TABS.filter((subTab) => !hidePersonalScope || subTab.value !== 'mine').map((subTab) => {
              const isActive = value === subTab.value;
              const subTabCount =
                subTab.value === 'all' ? groupItemCount : counts[subTab.value];
              return (
                <button
                  key={subTab.value}
                  type="button"
                  role="tab"
                  id={checklistTabId(subTab.value)}
                  aria-selected={isActive}
                  aria-controls={panelId}
                  onClick={() => onChange(subTab.value)}
                  className={cn(
                    'min-h-9 shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                    isActive
                      ? 'border-secondary-70 bg-secondary-10/60 font-bold text-secondary-80'
                      : 'border-neutral-20 bg-background font-medium text-neutral-70 hover:bg-neutral-10/60',
                  )}
                >
                  {`${subTab.label} (${formatNumber(subTabCount)})`}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop 5-Tab Segmented Switch (>= sm) */}
      <div className="hidden sm:block">
        <SegmentedSwitch
          options={options}
          value={value}
          onChange={onChange}
          mobileLayout="wrap"
          fullWidth
          ariaLabel="فیلتر چک‌لیست"
        />
      </div>
    </>
  );
}
