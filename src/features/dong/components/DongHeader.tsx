import { Coins } from 'lucide-react';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import { SegmentedSwitch } from '@/components/custom/segmented-switch';
import { UnderlineTabs } from '@/components/custom/underline-tabs';
import type { DongTab } from '../types';

interface DongTabsBarProps {
  activeTab: DongTab;
  onTabChange: (tab: DongTab) => void;
}

const TABS: { id: DongTab; label: string }[] = [
  { id: 'overview', label: 'نمای کلی' },
  { id: 'reports', label: 'گزارش‌ها' },
  { id: 'receipts', label: 'رسید‌ها' },
  { id: 'expenses', label: 'هزینه‌ها' },
];

export function DongHeader() {
  return (
    <GroupPageHeader
      title="هزینه‌ها و دنگ"
      logo={<Coins className="size-5" />}
    />
  );
}

export function DongTabsBar({ activeTab, onTabChange }: DongTabsBarProps) {
  return (
    <div className="-mx-4 flex items-center justify-start bg-transparent md:mx-0 md:mt-0 md:rounded-none md:p-0">
      <div className="w-full sm:hidden">
        <UnderlineTabs
          options={TABS}
          value={activeTab}
          onChange={onTabChange}
          ariaLabel="بخش‌های دنگ"
        />
      </div>

      <div className="hidden sm:block">
        <SegmentedSwitch
          options={TABS}
          value={activeTab}
          onChange={onTabChange}
          mobileLayout="fill"
          ariaLabel="بخش‌های دنگ"
        />
      </div>
    </div>
  );
}
