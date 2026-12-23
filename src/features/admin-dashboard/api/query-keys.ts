import type { DashboardChartPeriod } from '../types';

export const adminDashboardKeys = {
  all: ['admin-dashboard'] as const,
  overview: () => [...adminDashboardKeys.all, 'overview'] as const,
  performance: (period: DashboardChartPeriod) =>
    [...adminDashboardKeys.all, 'performance', period] as const,
  reportStats: () => [...adminDashboardKeys.all, 'report-stats'] as const,
  pendingReports: () => [...adminDashboardKeys.all, 'pending-reports'] as const,
  latestGroups: () => [...adminDashboardKeys.all, 'latest-groups'] as const,
};
