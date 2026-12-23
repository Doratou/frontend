import { AdminStatsSkeleton } from './AdminStatsSkeleton';
import { OverviewSection } from './OverviewSection';
import { PerformanceSection } from './PerformanceSection';
import { RankingsSection } from './RankingsSection';

export function AdminStatsView({
  showLoadingPreview,
}: {
  showLoadingPreview: boolean;
}) {
  if (showLoadingPreview) {
    return (
      <div className="flex flex-col gap-3.5">
        <AdminStatsSkeleton />
        <AdminStatsSkeleton />
        <AdminStatsSkeleton />
      </div>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-3 pb-4 xl:grid-cols-12">
      <PerformanceSection />
      <OverviewSection />
      <RankingsSection />
    </div>
  );
}
