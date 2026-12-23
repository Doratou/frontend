import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  getAdminOverviewStats,
  getAdminPerformanceStats,
  getAdminRankingsStats,
} from '../api/admin-stats-api';
import { adminStatsKeys } from '../api/query-keys';
import type { StatsTimeRange } from '../types';

export function useAdminPerformanceStats(period: StatsTimeRange) {
  return useQuery({
    queryKey: adminStatsKeys.performance(period),
    queryFn: ({ signal }) => getAdminPerformanceStats(period, signal),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useAdminOverviewStats() {
  return useQuery({
    queryKey: adminStatsKeys.overview(),
    queryFn: ({ signal }) => getAdminOverviewStats(signal),
    staleTime: 60_000,
    retry: 1,
  });
}

export function useAdminRankingsStats() {
  return useQuery({
    queryKey: adminStatsKeys.rankings(),
    queryFn: ({ signal }) => getAdminRankingsStats(signal),
    staleTime: 60_000,
    retry: 1,
  });
}
