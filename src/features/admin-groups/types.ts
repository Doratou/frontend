export type AdminGroupStatus = 'ACTIVE' | 'SETTLING' | 'ARCHIVED';
export type AdminGroupStatusUpdate = 'ACTIVE' | 'SETTLING' | 'CLOSED';
export type AdminGroupPlan = 'PREMIUM' | 'FREE';
export type AdminGroupTab = 'ALL' | AdminGroupStatus;
export type AdminGroupMemberRange = 'ALL' | '1-5' | '6-10' | '11+';
export type AdminGroupDateFilter =
  | 'ALL'
  | 'LAST_30_DAYS'
  | 'LAST_90_DAYS'
  | 'THIS_YEAR'
  | 'LAST_YEAR'
  | 'CUSTOM';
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
  description?: string | null;
  coverUrl?: string | null;
  coverAttachmentId?: string;
  canEdit: boolean;
  canRemoveMembers: boolean;
  canModerateContent: boolean;
  canSettle: boolean;
  canArchive: boolean;
  canReopen: boolean;
  premiumUntil?: string | null;
  ownerName: string;
  ownerAvatarAttachmentId?: number;
  ownerAvatarUrl?: string | null;
  ownerAvatarFallbackUrl?: string | null;
  memberCount: number;
  plan: AdminGroupPlan;
  status: AdminGroupStatus;
  storageMb: number;
  activeDays: number;
  createdAtLabel: string;
}

export const DEFAULT_ADMIN_GROUP_FILTERS: AdminGroupFilters = {
  plan: 'ALL',
  memberRange: 'ALL',
  dateRange: 'ALL',
  createdFrom: null,
  createdTo: null,
};
