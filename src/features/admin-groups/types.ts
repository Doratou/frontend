export type AdminGroupStatus = 'ACTIVE' | 'SETTLING' | 'ARCHIVED';
export type AdminGroupPlan = 'PREMIUM' | 'FREE';
export type AdminGroupTab = 'ALL' | AdminGroupStatus;
export type AdminGroupMemberRange = 'ALL' | '1-5' | '6-10' | '11+';
export type AdminGroupDateFilter =
  'ALL' | 'LAST_30_DAYS' | 'LAST_90_DAYS' | '1405' | '1404' | 'CUSTOM';
export type AdminGroupSortOption =
  'NEWEST' | 'OLDEST' | 'MOST_MEMBERS' | 'MOST_STORAGE' | 'LONGEST_ACTIVE';

export interface AdminGroupFilters {
  plan: 'ALL' | AdminGroupPlan;
  memberRange: AdminGroupMemberRange;
  dateRange: AdminGroupDateFilter;
  createdFrom: string | null;
  createdTo: string | null;
}

export interface AdminGroupRecord {
  id: string;
  title: string;
  ownerName: string;
  ownerAvatarUrl?: string | null;
  memberCount: number;
  plan: AdminGroupPlan;
  status: AdminGroupStatus;
  storageMb: number;
  activeDays: number;
  createdAtIso: string;
  createdAtLabel: string;
  createdYear: '1405' | '1404';
  withinLast30Days: boolean;
}

export const DEFAULT_ADMIN_GROUP_FILTERS: AdminGroupFilters = {
  plan: 'ALL',
  memberRange: 'ALL',
  dateRange: 'ALL',
  createdFrom: null,
  createdTo: null,
};
