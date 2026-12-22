import type { StatsTimeRange } from '../types';

export const adminStatsKeys = {
  all: ['admin', 'statistics'] as const,
  performance: (period: StatsTimeRange) =>
    [...adminStatsKeys.all, 'performance', period] as const,
  overview: () => [...adminStatsKeys.all, 'overview'] as const,
  rankings: () => [...adminStatsKeys.all, 'rankings'] as const,
};
