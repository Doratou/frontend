import { useMemo, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  useAdminReportStats,
  useDashboardOverview,
  useDashboardPerformance,
  useLatestGroups,
  usePendingReports,
} from '@/features/admin-dashboard/api/admin-dashboard-api';
import { mapDashboardKpis } from '@/features/admin-dashboard/api/mappers';
import { AdminDashboardSkeleton } from '@/features/admin-dashboard/components/AdminDashboardSkeleton';
import { DashboardKpiCard } from '@/features/admin-dashboard/components/DashboardKpiCard';
import { LatestGroupsCard } from '@/features/admin-dashboard/components/LatestGroupsCard';
import { NewUsersBarChartCard } from '@/features/admin-dashboard/components/NewUsersBarChartCard';
import { PendingTicketsCard } from '@/features/admin-dashboard/components/PendingTicketsCard';
import { QuickAccessCard } from '@/features/admin-dashboard/components/QuickAccessCard';
import type { DashboardChartPeriod } from '@/features/admin-dashboard/types';
import { ApiError } from '@/lib/api/error';

function getDashboardErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return 'برای مشاهده داشبورد ادمین باید با حساب مدیریت وارد شوید.';
    }
    if (error.status === 403) {
      return 'شما دسترسی لازم (نقش ADMIN) برای مشاهده این بخش را ندارید.';
    }
    if (error.status === 503) {
      return 'سرویس داشبورد موقتاً در دسترس نیست. لطفاً چند لحظه بعد دوباره تلاش کنید.';
    }
  }
  return 'دریافت اطلاعات داشبورد با خطا مواجه شد. لطفاً دوباره تلاش کنید.';
}

export function Component() {
  const [chartPeriod, setChartPeriod] =
    useState<DashboardChartPeriod>('monthly');

  const overviewQuery = useDashboardOverview();
  const monthlyPerformanceQuery = useDashboardPerformance('monthly');
  const chartPerformanceQuery = useDashboardPerformance(chartPeriod);
  const reportStatsQuery = useAdminReportStats();
  const pendingReportsQuery = usePendingReports();
  const latestGroupsQuery = useLatestGroups();

  const kpis = useMemo(() => {
    if (!overviewQuery.data || !monthlyPerformanceQuery.data) return [];
    const pendingTicketsCount =
      reportStatsQuery.data?.by_status.PENDING ??
      overviewQuery.data.statistics.reports.open;
    return mapDashboardKpis({
      overview: overviewQuery.data,
      monthlyPerformance: monthlyPerformanceQuery.data.dto,
      pendingTicketsCount,
    });
  }, [
    monthlyPerformanceQuery.data,
    overviewQuery.data,
    reportStatsQuery.data?.by_status.PENDING,
  ]);

  const isInitialLoading =
    overviewQuery.isPending ||
    monthlyPerformanceQuery.isPending ||
    chartPerformanceQuery.isPending ||
    reportStatsQuery.isPending ||
    pendingReportsQuery.isPending ||
    latestGroupsQuery.isPending;

  if (isInitialLoading) {
    return <AdminDashboardSkeleton />;
  }

  const firstError =
    overviewQuery.error ??
    monthlyPerformanceQuery.error ??
    chartPerformanceQuery.error ??
    reportStatsQuery.error ??
    pendingReportsQuery.error ??
    latestGroupsQuery.error;

  if (
    firstError ||
    !overviewQuery.data ||
    !monthlyPerformanceQuery.data ||
    !chartPerformanceQuery.data ||
    !pendingReportsQuery.data ||
    !latestGroupsQuery.data
  ) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center rounded-2xl border border-danger-20 bg-white p-6 text-center shadow-sm">
        <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-danger-10 text-danger-40">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </div>
        <h2 className="text-base font-bold text-primary-80">
          خطا در دریافت اطلاعات داشبورد
        </h2>
        <p className="mt-1.5 text-sm font-medium text-neutral-60">
          {getDashboardErrorMessage(firstError)}
        </p>
        <Button
          type="button"
          variant="outline"
          size="md"
          className="mt-4 gap-1.5"
          onClick={() => {
            void overviewQuery.refetch();
            void monthlyPerformanceQuery.refetch();
            void chartPerformanceQuery.refetch();
            void reportStatsQuery.refetch();
            void pendingReportsQuery.refetch();
            void latestGroupsQuery.refetch();
          }}
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          تلاش مجدد
        </Button>
      </div>
    );
  }

  const totalPending =
    reportStatsQuery.data?.by_status.PENDING ?? pendingReportsQuery.data.total;

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-3 pb-4 xl:grid-cols-12">
      {/* KPI summary row inside white section card matching the rest of the page */}
      <section
        aria-label="خلاصه آمار کلیدی"
        className="rounded-2xl border border-primary-20/75 bg-white p-3.5 shadow-[0_2px_10px_-3px_rgba(35,31,94,0.06)] md:rounded-3xl md:p-4 xl:col-span-12"
      >
        <div className="grid grid-cols-2 gap-2.5 md:gap-3 lg:grid-cols-4">
          {kpis.map((item) => (
            <DashboardKpiCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Middle row: Pending tickets (right) + New users bar chart (left) */}
      <PendingTicketsCard
        tickets={pendingReportsQuery.data.items}
        totalPending={totalPending}
        className="xl:col-span-7"
      />
      <NewUsersBarChartCard
        period={chartPeriod}
        onPeriodChange={setChartPeriod}
        series={chartPerformanceQuery.data.chartSeries}
        isFetching={chartPerformanceQuery.isFetching}
        className="xl:col-span-5"
      />

      {/* Bottom row: Latest groups (right) + Quick access (left) */}
      <LatestGroupsCard
        groups={latestGroupsQuery.data}
        className="xl:col-span-7"
      />
      <QuickAccessCard className="xl:col-span-5" />
    </div>
  );
}
