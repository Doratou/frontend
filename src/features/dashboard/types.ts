import type { ReactNode } from 'react';

export type DashboardGroupStatus = 'ACTIVE' | 'SETTLING' | 'ARCHIVED';

export interface DashboardGroupPreview {
  id: string;
  title: string;
  memberCount: number;
  subtitleText?: string;
  status: DashboardGroupStatus;
  isPremium?: boolean;
  coverSrc: string;
  coverFallbackSrc?: string;
  settlementPercent: number | null;
  settlementLabel: string;
  isFullySettled: boolean;
  membersSlot?: ReactNode;
}

export interface DashboardFriendRequestPreview {
  id: string;
  name: string;
  avatarUrl?: string | null;
  fallbackAvatarUrl?: string | null;
  dateLabel: string;
  busyAction: 'accept' | 'reject' | null;
  settledAction: 'accept' | 'reject' | null;
}

export interface DashboardNotificationPreview {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  unread: boolean;
  href: string;
}
