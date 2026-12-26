import type { QueryKey } from '@tanstack/react-query';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import type { NotificationFilterStatus, NotificationPlatform } from '../types';

export interface NotificationListFilters {
  status?: NotificationFilterStatus;
  groupId?: string;
  limit?: number;
}

const all = ['notifications'] as const;

export const notificationKeys = {
  all,
  lists: () => [...all, 'list'] as const,
  list: (filters: NotificationListFilters = {}) =>
    [...all, 'list', filters] as const,
  unreadCounts: () => [...all, 'unread-count'] as const,
  unreadCount: (groupId?: string) =>
    [...all, 'unread-count', groupId ?? 'all'] as const,
  preferences: (platform?: NotificationPlatform) =>
    [...ROOT_QUERY_KEYS.notificationPreferences, platform ?? 'all'] as const,
  accountPreferences: (accountId?: string) =>
    [...ROOT_QUERY_KEYS.notificationPreferences, 'all', accountId] as const,
};

export function getNotificationListFilters(
  queryKey: QueryKey,
): NotificationListFilters | undefined {
  if (
    queryKey.length < 3 ||
    queryKey[0] !== 'notifications' ||
    queryKey[1] !== 'list'
  ) {
    return undefined;
  }
  const candidate = queryKey[2];
  if (typeof candidate !== 'object' || candidate === null) return undefined;
  const record = candidate as Record<string, unknown>;
  const status =
    record.status === 'all' ||
    record.status === 'unread' ||
    record.status === 'read'
      ? record.status
      : undefined;
  const groupId =
    typeof record.groupId === 'string' ? record.groupId : undefined;
  const limit = typeof record.limit === 'number' ? record.limit : undefined;
  return { status, groupId, limit };
}
