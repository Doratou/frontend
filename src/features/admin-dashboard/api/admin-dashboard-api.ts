import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import type { DashboardChartPeriod } from '../types';
import {
  adminGroupsListSchema,
  adminReportsListSchema,
  adminReportStatsSchema,
  dashboardOverviewSchema,
  dashboardPerformanceSchema,
} from './contracts';
import {
  mapLatestGroups,
  mapPendingTickets,
  mapPerformanceToBarSeries,
} from './mappers';
import { adminDashboardKeys } from './query-keys';

const PERIOD_TO_API: Record<DashboardChartPeriod, 'week' | 'month' | 'year'> = {
  weekly: 'week',
  monthly: 'month',
  yearly: 'year',
};

export async function getDashboardOverview(signal?: AbortSignal) {
  const response = await apiClient.get<unknown>('/admin/statistics/overview', {
    signal,
  });
  return unwrapEnvelope(response.data, dashboardOverviewSchema);
}

export async function getDashboardPerformance(
  period: DashboardChartPeriod,
  signal?: AbortSignal,
) {
  const response = await apiClient.get<unknown>(
    '/admin/statistics/performance',
    {
      params: { period: PERIOD_TO_API[period] },
      signal,
    },
  );
  return unwrapEnvelope(response.data, dashboardPerformanceSchema);
}

export async function getAdminReportStats(signal?: AbortSignal) {
  const response = await apiClient.get<unknown>('/admin/reports/stats', {
    signal,
  });
  return unwrapEnvelope(response.data, adminReportStatsSchema);
}

export async function getPendingReports(signal?: AbortSignal) {
  const response = await apiClient.get<unknown>('/admin/reports', {
    params: {
      status: 'PENDING',
      page: 1,
      limit: 3,
      order_by: 'created_at',
      order_desc: true,
    },
    signal,
  });
  return unwrapEnvelope(response.data, adminReportsListSchema);
}

export async function getLatestGroups(signal?: AbortSignal) {
  const response = await apiClient.get<unknown>('/admin/groups', {
    params: {
      page: 1,
      limit: 3,
      sort_by: 'NEWEST',
    },
    signal,
  });
  return unwrapEnvelope(response.data, adminGroupsListSchema);
}

export function useDashboardOverview() {
  return useQuery({
    queryKey: adminDashboardKeys.overview(),
    queryFn: ({ signal }) => getDashboardOverview(signal),
    staleTime: 60_000,
    retry: 1,
  });
}

export function useDashboardPerformance(period: DashboardChartPeriod) {
  return useQuery({
    queryKey: adminDashboardKeys.performance(period),
    queryFn: ({ signal }) => getDashboardPerformance(period, signal),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    retry: 1,
    select: (dto) => ({
      dto,
      chartSeries: mapPerformanceToBarSeries(period, dto),
    }),
  });
}

export function useAdminReportStats() {
  return useQuery({
    queryKey: adminDashboardKeys.reportStats(),
    queryFn: ({ signal }) => getAdminReportStats(signal),
    staleTime: 30_000,
    retry: 1,
  });
}

export function usePendingReports() {
  return useQuery({
    queryKey: adminDashboardKeys.pendingReports(),
    queryFn: ({ signal }) => getPendingReports(signal),
    staleTime: 30_000,
    retry: 1,
    select: (dto) => ({
      items: mapPendingTickets(dto),
      total: dto.total,
    }),
  });
}

export function useLatestGroups() {
  return useQuery({
    queryKey: adminDashboardKeys.latestGroups(),
    queryFn: ({ signal }) => getLatestGroups(signal),
    staleTime: 60_000,
    retry: 1,
    select: (dto) => mapLatestGroups(dto),
  });
}
