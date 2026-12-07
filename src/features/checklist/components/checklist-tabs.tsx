import { useMemo } from 'react';
import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import { CHECKLIST_TABS } from '@/features/checklist/config';
import { checklistTabId } from '@/features/checklist/utils';
import { formatNumber } from '@/utils/format';
import type { ChecklistTab } from '@/features/checklist/types';

interface ChecklistTabsProps {
  value: ChecklistTab;
  counts: Record<ChecklistTab, number>;
  onChange: (tab: ChecklistTab) => void;
  panelId: string;
}

export function ChecklistTabs({
  value,
  counts,
  onChange,
  panelId,
}: ChecklistTabsProps) {
  const options = useMemo<SegmentedOption<ChecklistTab>[]>(
    () =>
      CHECKLIST_TABS.map((tab) => ({
        id: tab.value,
        label: `${tab.label} (${formatNumber(counts[tab.value])})`,
        domId: checklistTabId(tab.value),
        controls: panelId,
      })),
    [counts, panelId],
  );

  return (
    <SegmentedSwitch
      options={options}
      value={value}
      onChange={onChange}
      mobileLayout="wrap"
      fullWidth
      ariaLabel="فیلتر چک‌لیست"
    />
  );
}
