import type {
  AdminGroupDateFilter,
  AdminGroupFilters,
  AdminGroupMemberRange,
  AdminGroupPlan,
  AdminGroupSortOption,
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
  { value: 'THIS_YEAR', label: 'امسال' },
  { value: 'LAST_YEAR', label: 'سال گذشته' },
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

export function hasAdminGroupDateFilter(filters: AdminGroupFilters): boolean {
  return (
    filters.dateRange !== 'ALL' &&
    (filters.dateRange !== 'CUSTOM' ||
      Boolean(filters.createdFrom || filters.createdTo))
  );
}

export function requiresAdminGroupDateScan(
  filters: AdminGroupFilters,
): boolean {
  return (
    filters.dateRange === 'LAST_90_DAYS' ||
    (filters.dateRange === 'CUSTOM' && hasAdminGroupDateFilter(filters))
  );
}

export function countActiveFilters(filters: AdminGroupFilters): number {
  let count = 0;
  if (filters.plan !== 'ALL') count += 1;
  if (filters.memberRange !== 'ALL') count += 1;
  if (hasAdminGroupDateFilter(filters)) count += 1;
  return count;
}
