import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { jalaliParts } from '@/lib/persian-date';
import { toEnglishDigits } from '@/utils/format';
import {
  getAdminGroupDetails,
  getAdminGroups,
  mapAdminGroup,
} from '../api/admin-groups-api';
import { ADMIN_GROUPS_QUERY_KEY } from '../api/query-keys';
import type {
  AdminGroupFilters,
  AdminGroupSortOption,
  AdminGroupTab,
} from '../types';
import { requiresAdminGroupDateScan } from '../utils';

const SCAN_PAGE_SIZE = 100;
const DIGITS_ONLY_RE = /^\d+$/;
const POSITIVE_ID_RE = /^[1-9]\d*$/;

interface ListOptions {
  tab: AdminGroupTab;
  search: string;
  filters: AdminGroupFilters;
  sort: AdminGroupSortOption;
  page: number;
  limit: number;
}

const memberBounds = {
  ALL: {},
  '1-5': { min_members: 1, max_members: 5 },
  '6-10': { min_members: 6, max_members: 10 },
  '11+': { min_members: 11 },
};

export function useAdminGroups(
  { tab, search, filters, sort, page, limit }: ListOptions,
  enabled = true,
) {
  const { dateRange, createdFrom, createdTo } = filters;
  const needsDateScan = requiresAdminGroupDateScan(filters);
  const status =
    tab === 'ARCHIVED' ? 'CLOSED' : tab === 'ALL' ? undefined : tab;
  const currentYear = jalaliParts(new Date()).year;
  const searchText = search.trim();
  const numericSearch = toEnglishDigits(searchText);
  const params = {
    search: DIGITS_ONLY_RE.test(numericSearch)
      ? numericSearch
      : searchText || undefined,
    status: needsDateScan ? undefined : status,
    is_premium: filters.plan === 'ALL' ? undefined : filters.plan === 'PREMIUM',
    ...memberBounds[filters.memberRange],
    year:
      dateRange === 'THIS_YEAR'
        ? currentYear
        : dateRange === 'LAST_YEAR'
          ? currentYear - 1
          : undefined,
    recent_days: dateRange === 'LAST_30_DAYS' ? 30 : undefined,
    sort_by: sort,
    page: needsDateScan ? 1 : page,
    limit: needsDateScan ? SCAN_PAGE_SIZE : limit,
  };

  const dateScan = needsDateScan ? { dateRange, createdFrom, createdTo } : null;
  return useQuery({
    queryKey: [...ADMIN_GROUPS_QUERY_KEY, 'list', params, dateScan],
    enabled,
    staleTime: 15_000,
    retry: false,
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) => getAdminGroups(params, dateScan, signal),
    select: (data) => {
      if (!needsDateScan) {
        return { ...data, items: data.items.map(mapAdminGroup) };
      }
      const items = status
        ? data.items.filter((group) => group.status === status)
        : data.items;
      const offset = (page - 1) * limit;
      return {
        counts: data.counts,
        items: items.slice(offset, offset + limit).map(mapAdminGroup),
        pagination: { page, limit, total: items.length },
      };
    },
  });
}

export function useAdminGroupDetails(groupId: string) {
  return useQuery({
    queryKey: [...ADMIN_GROUPS_QUERY_KEY, 'details', groupId],
    enabled: POSITIVE_ID_RE.test(groupId),
    retry: false,
    queryFn: ({ signal }) => getAdminGroupDetails(groupId, signal),
  });
}
