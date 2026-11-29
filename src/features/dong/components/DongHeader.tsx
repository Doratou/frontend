import React from 'react';
import { Coins, Plus } from 'lucide-react';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { DongTab } from '../types';

interface DongHeaderProps {
  activeTab: DongTab;
  onTabChange: (tab: DongTab) => void;
  onCreateExpense?: () => void;
  groupName?: string;
}

const TABS: { id: DongTab; label: string }[] = [
  { id: 'overview', label: 'نمای کلی' },
  { id: 'reports', label: 'گزارش‌ها' },
  { id: 'receipts', label: 'رسید‌ها' },
  { id: 'expenses', label: 'هزینه‌ها' },
];

export const DongHeader: React.FC<Pick<DongHeaderProps, 'onCreateExpense'>> = ({
  onCreateExpense,
}) => {
  return (
    <GroupPageHeader
      title="دنگ"
      logo={<Coins className="size-5" />}
      action={
        onCreateExpense ? (
          <Button
            tone="secondary"
            radius="md"
            endIcon={<Plus className="size-4" />}
            onClick={onCreateExpense}
            className="shrink-0 max-[400px]:w-8.75 max-[400px]:px-0"
          >
            <span className="max-[400px]:sr-only">ثبت هزینه جدید</span>
          </Button>
        ) : null
      }
    />
  );
};

export const DongTabsBar: React.FC<
  Pick<DongHeaderProps, 'activeTab' | 'onTabChange' | 'groupName'>
> = ({ activeTab, onTabChange, groupName = 'اکیپ' }) => {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-caption font-medium text-neutral-60">
        دنگ‌های اکیپ «{groupName}»
      </span>

      {/* Tab Pills */}
      <div className="flex items-center justify-between gap-1 overflow-x-auto rounded-xl border border-secondary-20/60 bg-secondary-10/60 p-1 sm:justify-start sm:gap-1.5">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'flex-1 cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 sm:flex-none sm:px-4 sm:text-button-sm',
                isActive
                  ? 'bg-secondary-70 text-white shadow-xs'
                  : 'text-neutral-70 hover:bg-white/80 hover:text-primary-80',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
