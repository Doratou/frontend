import type {
  AdminGroupDateFilter,
  AdminGroupFilters,
  AdminGroupMemberRange,
  AdminGroupPlan,
  AdminGroupRecord,
  AdminGroupSortOption,
  AdminGroupTab,
} from './types';

export const PLAN_FILTER_OPTIONS: readonly {
  value: 'ALL' | AdminGroupPlan;
  label: string;
}[] = [
  { value: 'ALL', label: 'همه' },
  { value: 'PREMIUM', label: 'پریمیوم' },
  { value: 'FREE', label: 'عادی' },
];

export const MEMBER_RANGE_OPTIONS: readonly {
  value: AdminGroupMemberRange;
  label: string;
}[] = [
  { value: 'ALL', label: 'همه' },
  { value: '1-5', label: '۱ تا ۵' },
  { value: '6-10', label: '۶ تا ۱۰' },
  { value: '11+', label: 'بیش از ۱۰' },
];

export const DATE_FILTER_OPTIONS: readonly {
  value: Exclude<AdminGroupDateFilter, 'CUSTOM'>;
  label: string;
}[] = [
  { value: 'ALL', label: 'همه زمان‌ها' },
  { value: 'LAST_30_DAYS', label: '۳۰ روز اخیر' },
  { value: 'LAST_90_DAYS', label: '۹۰ روز اخیر (۳ ماه)' },
  { value: '1405', label: 'امسال (۱۴۰۵)' },
  { value: '1404', label: 'سال گذشته (۱۴۰۴)' },
];

export const SORT_OPTIONS: readonly {
  value: AdminGroupSortOption;
  label: string;
}[] = [
  { value: 'NEWEST', label: 'جدیدترین' },
  { value: 'OLDEST', label: 'قدیمی‌ترین' },
  { value: 'MOST_MEMBERS', label: 'بیشترین تعداد اعضا' },
  { value: 'MOST_STORAGE', label: 'بیشترین حجم مصرفی' },
  { value: 'LONGEST_ACTIVE', label: 'بیشترین مدت فعال' },
];

export function countActiveFilters(filters: AdminGroupFilters): number {
  let count = 0;
  if (filters.plan !== 'ALL') count += 1;
  if (filters.memberRange !== 'ALL') count += 1;
  if (
    filters.dateRange !== 'ALL' &&
    (filters.dateRange !== 'CUSTOM' ||
      Boolean(filters.createdFrom) ||
      Boolean(filters.createdTo))
  ) {
    count += 1;
  }
  return count;
}

export function filterAdminGroups(
  groups: AdminGroupRecord[],
  tab: AdminGroupTab,
  searchQuery: string,
  filters: AdminGroupFilters,
): AdminGroupRecord[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return groups.filter((group) => {
    if (tab !== 'ALL' && group.status !== tab) return false;

    if (normalizedQuery) {
      const matchesTitle = group.title.toLowerCase().includes(normalizedQuery);
      const matchesOwner = group.ownerName
        .toLowerCase()
        .includes(normalizedQuery);
      if (!matchesTitle && !matchesOwner) return false;
    }

    if (filters.plan !== 'ALL' && group.plan !== filters.plan) return false;

    if (filters.memberRange === '1-5' && group.memberCount > 5) return false;
    if (
      filters.memberRange === '6-10' &&
      (group.memberCount < 6 || group.memberCount > 10)
    ) {
      return false;
    }
    if (filters.memberRange === '11+' && group.memberCount < 11) return false;

    if (filters.dateRange === 'LAST_30_DAYS' && !group.withinLast30Days) {
      return false;
    }
    if (filters.dateRange === 'LAST_90_DAYS') {
      const groupTime = Date.parse(group.createdAtIso);
      const ninetyDaysAgo = Date.parse('2026-12-21') - 90 * 24 * 60 * 60 * 1000;
      if (!Number.isFinite(groupTime) || groupTime < ninetyDaysAgo) {
        return false;
      }
    }
    if (filters.dateRange === '1405' && group.createdYear !== '1405') {
      return false;
    }
    if (filters.dateRange === '1404' && group.createdYear !== '1404') {
      return false;
    }
    if (filters.dateRange === 'CUSTOM') {
      if (filters.createdFrom && group.createdAtIso < filters.createdFrom) {
        return false;
      }
      if (filters.createdTo && group.createdAtIso > filters.createdTo) {
        return false;
      }
    }

    return true;
  });
}

export function sortAdminGroups(
  groups: AdminGroupRecord[],
  sort: AdminGroupSortOption,
): AdminGroupRecord[] {
  const list = [...groups];
  switch (sort) {
    case 'OLDEST':
      return list.sort((a, b) => a.createdAtIso.localeCompare(b.createdAtIso));
    case 'MOST_MEMBERS':
      return list.sort((a, b) => b.memberCount - a.memberCount);
    case 'MOST_STORAGE':
      return list.sort((a, b) => b.storageMb - a.storageMb);
    case 'LONGEST_ACTIVE':
      return list.sort((a, b) => b.activeDays - a.activeDays);
    case 'NEWEST':
    default:
      return list.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  }
}
