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
    <div className="sticky top-0 z-30 -mx-1 flex items-center justify-start rounded-t-xl bg-background/95 px-1 py-1 backdrop-blur-sm md:static md:mx-0 md:rounded-none md:bg-transparent md:p-0 md:backdrop-blur-none">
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
