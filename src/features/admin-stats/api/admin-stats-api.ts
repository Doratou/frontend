import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import type {
  RangePerformanceStats,
  StatsTimeRange,
  TopListsStats,
} from '../types';
import {
  adminOverviewDataSchema,
  adminPerformanceDataSchema,
  adminRankingsDataSchema,
} from './contracts';
import {
  mapOverviewDto,
  mapPerformanceDto,
  mapRankingsDto,
  type MappedOverviewStats,
} from './mappers';

export async function getAdminPerformanceStats(
  period: StatsTimeRange,
  signal?: AbortSignal,
): Promise<RangePerformanceStats> {
  const response = await apiClient.get<unknown>(
    '/admin/statistics/performance',
    {
      params: { period },
      signal,
    },
  );
  const dto = unwrapEnvelope(response.data, adminPerformanceDataSchema);
  return mapPerformanceDto(dto);
}

export async function getAdminOverviewStats(
  signal?: AbortSignal,
): Promise<MappedOverviewStats> {
  const response = await apiClient.get<unknown>('/admin/statistics/overview', {
    signal,
  });
  const dto = unwrapEnvelope(response.data, adminOverviewDataSchema);
  return mapOverviewDto(dto);
}

export async function getAdminRankingsStats(
  signal?: AbortSignal,
): Promise<TopListsStats> {
  const response = await apiClient.get<unknown>('/admin/statistics/rankings', {
    signal,
  });
  const dto = unwrapEnvelope(response.data, adminRankingsDataSchema);
  return mapRankingsDto(dto);
}
