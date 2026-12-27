import type { AdminUserFilters } from './api/admin-users-api';

export const JOINED_OPTIONS: readonly {
  value: Exclude<AdminUserFilters['joined'], 'CUSTOM'>;
  label: string;
}[] = [
  { value: 'ALL', label: 'همه زمان‌ها' },
  { value: 'LAST_30_DAYS', label: '۳۰ روز اخیر' },
  { value: 'LAST_90_DAYS', label: '۹۰ روز اخیر (۳ ماه)' },
  { value: 'THIS_YEAR', label: 'امسال' },
  { value: 'LAST_YEAR', label: 'سال گذشته' },
];
