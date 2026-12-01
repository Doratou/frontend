import React from 'react';
import { Coins } from 'lucide-react';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import type { DongTab } from '../types';
import { DongSegmentedSwitch } from './DongSegmentedSwitch';

interface DongHeaderProps {
  activeTab: DongTab;
  onTabChange: (tab: DongTab) => void;
  groupName?: string;
}

const TABS: { id: DongTab; label: string }[] = [
  { id: 'overview', label: 'نمای کلی' },
  { id: 'reports', label: 'گزارش‌ها' },
  { id: 'receipts', label: 'رسید‌ها' },
  { id: 'expenses', label: 'هزینه‌ها' },
];

export const DongHeader: React.FC = () => {
  return <GroupPageHeader title="دنگ" logo={<Coins className="size-5" />} />;
};

export const DongTabsBar: React.FC<
  Pick<DongHeaderProps, 'activeTab' | 'onTabChange'>
> = ({ activeTab, onTabChange }) => {
  return (
    <div className="flex items-center justify-start">
      <DongSegmentedSwitch
        options={TABS}
        value={activeTab}
        onChange={onTabChange}
        fullWidthMobile
        ariaLabel="بخش‌های دنگ"
      />
    </div>
  );
};
