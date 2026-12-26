import { TrendingUp } from 'lucide-react';
import { useAdminRankingsStats } from '../hooks/use-admin-stats';
import { TopListCard } from './TopListCard';
import { AdminSectionCard } from '@/components/custom/admin-section-card';
import { StatsQueryFallback } from './StatsQueryFallback';

export function RankingsSection() {
  const query = useAdminRankingsStats();
  if (!query.data) {
    return (
      <div className="xl:col-span-12">
        <StatsQueryFallback query={query} />
      </div>
    );
  }

  const topLists = query.data;
  return (
    <AdminSectionCard
      className="xl:col-span-12"
      title="ترین‌ها"
      subtitle="از ابتدا تا امروز · ۵ مورد اول"
      icon={TrendingUp}
    >
      <div className="flex flex-col gap-2.5">
        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-3">
          <TopListCard title="خریداران توکن" items={topLists.tokenBuyers} />
          <TopListCard
            title="پرجمعیت‌ترین اکیپ‌ها"
            items={topLists.largestGroups}
          />
          <TopListCard
            title="بیشترین مصرف توکن"
            items={topLists.topTokenConsumers}
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
          <TopListCard
            title="بیشترین حجم مصرفی (مگابایت)"
            items={topLists.topStorageGroups}
          />
          <TopListCard
            title="طولانی‌ترین سفرها"
            items={topLists.longestTrips}
          />
        </div>
      </div>
    </AdminSectionCard>
  );
}
