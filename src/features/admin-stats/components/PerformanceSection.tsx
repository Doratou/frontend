import { useState } from 'react';
import { ChartLine, Coins, Crown, Users, UsersRound } from 'lucide-react';
import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import { formatNumber } from '@/utils/format';
import { useAdminPerformanceStats } from '../hooks/use-admin-stats';
import type { StatsTimeRange } from '../types';
import { StatKpiCard } from './StatKpiCard';
import { UserGrowthChart } from './UserGrowthChart';
import { AdminSectionCard } from '@/components/custom/admin-section-card';
import { StatsQueryFallback } from './StatsQueryFallback';

const RANGE_OPTIONS: readonly SegmentedOption<StatsTimeRange>[] = [
  { id: 'week', label: 'هفته' },
  { id: 'month', label: 'ماه' },
  { id: 'year', label: 'سال' },
  { id: 'all', label: 'کل' },
];

export function PerformanceSection() {
  const [range, setRange] = useState<StatsTimeRange>('month');
  const query = useAdminPerformanceStats(range);
  const rangeStats = query.data;

  return (
    <AdminSectionCard
      className="xl:col-span-12"
      title="عملکرد در بازه انتخابی"
      subtitle="فیلتر زمان فقط روی همین کادر اثر دارد"
      icon={ChartLine}
      action={
        <SegmentedSwitch
          options={RANGE_OPTIONS}
          value={range}
          onChange={setRange}
          size="sm"
          mobileLayout="fill"
          tone="primary"
          ariaLabel="بازه زمانی آمار"
          className="w-full md:w-auto"
        />
      }
    >
      {rangeStats ? (
        <>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <StatKpiCard
              label="کاربران جدید"
              value={formatNumber(rangeStats.newUsers)}
              sublabel={rangeStats.newUsersSublabel}
              tone="primary"
              icon={Users}
            />
            <StatKpiCard
              label="اکیپ‌های ساخته‌شده"
              value={formatNumber(rangeStats.createdGroups)}
              sublabel={rangeStats.createdGroupsSublabel}
              tone="primary"
              icon={UsersRound}
            />
            <StatKpiCard
              label="توکن فروخته‌شده"
              value={formatNumber(rangeStats.tokensSold)}
              sublabel={`${formatNumber(rangeStats.tokensSoldRevenueToman)} تومان`}
              tone="accent"
              icon={Coins}
            />
            <StatKpiCard
              label="مصرف برای پرمیوم"
              value={formatNumber(rangeStats.premiumTokenSpent)}
              sublabel={rangeStats.premiumTokenSpentSublabel}
              tone="accent"
              icon={Crown}
            />
          </div>

          <UserGrowthChart data={rangeStats.growthSeries} />
        </>
      ) : (
        <StatsQueryFallback query={query} />
      )}
    </AdminSectionCard>
  );
}
