import { useMemo } from 'react';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import axios from 'axios';
import { toast } from '@/components/custom/toast';
import { getApiErrorMessage } from '@/lib/api/error';
import { useAuthStore } from '@/stores/auth-store';
import { isVisibleNotification } from '../api/contracts';
import { NotificationError } from '../api/notification-error';
import {
  batchUpsertNotificationPreferences,
  deleteNotificationById,
  getNotificationPreferences,
  getNotifications,
  getUnreadNotificationsCount,
  markNotificationsRead,
  resetNotificationPreferences,
  upsertNotificationPreference,
} from '../api/notifications-api';
import { getToggleableNotificationEvents } from '../notifications.config';
import {
  getNotificationListFilters,
  notificationKeys,
} from '../api/query-keys';
import {
  isNotificationEventEnabled,
  useNotificationPreferencesStore,
} from '../stores/notification-preferences-store';
import type {
  NotificationFilterStatus,
  NotificationItem,
  NotificationPlatform,
  NotificationsPageResult,
  UnreadCountResult,
} from '../types';

const DEFAULT_PAGE_LIMIT = 20;

function showNotificationError(error: unknown, fallback: string) {
  if (axios.isCancel(error)) return;
  toast.error(getApiErrorMessage(error, { fallback }));
}

function updateCachedLists(
  queryClient: QueryClient,
  updater: (
    data: InfiniteData<NotificationsPageResult>,
  ) => InfiniteData<NotificationsPageResult>,
) {
  queryClient.setQueriesData<InfiniteData<NotificationsPageResult>>(
    { queryKey: notificationKeys.lists() },
    (old) => (old ? updater(old) : old),
  );
}

export function getHighestCachedNotificationId(
  queryClient: QueryClient,
): number {
  const queries = queryClient.getQueriesData<
    InfiniteData<NotificationsPageResult>
  >({ queryKey: notificationKeys.lists() });
  let highest = 0;
  for (const [, data] of queries) {
    if (!data) continue;
    for (const page of data.pages) {
      for (const item of page.items) {
        if (item.numericId > highest) highest = item.numericId;
      }
    }
  }
  return highest;
}

function matchesListFilters(
  item: NotificationItem,
  filters: { status?: NotificationFilterStatus; groupId?: string } | undefined,
): boolean {
  if (!filters) return true;
  if (filters.groupId && item.groupId !== filters.groupId) return false;
  if (filters.status === 'unread' && !item.unread) return false;
  if (filters.status === 'read' && item.unread) return false;
  return true;
}

export function mergeSyncedNotificationsIntoCache(
  queryClient: QueryClient,
  incomingAsc: NotificationItem[],
) {
  if (incomingAsc.length === 0) return;
  const incomingDesc = [...incomingAsc].sort(
    (a, b) => b.numericId - a.numericId,
  );

  const queries = queryClient.getQueriesData<
    InfiniteData<NotificationsPageResult>
  >({ queryKey: notificationKeys.lists() });

  for (const [queryKey, old] of queries) {
    if (!old || old.pages.length === 0) continue;
    const filters = getNotificationListFilters(queryKey);
    const matching = incomingDesc.filter((item) =>
      matchesListFilters(item, filters),
    );
    if (matching.length === 0) continue;

    const matchingIds = new Set(matching.map((item) => item.id));
    const existingUnreadIds = new Set<string>();
    for (const page of old.pages) {
      for (const item of page.items) {
        if (item.unread) existingUnreadIds.add(item.id);
      }
    }

    const [firstPage, ...restPages] = old.pages;
    if (!firstPage) continue;
    const dedupedFirstItems = firstPage.items.filter(
      (item) => !matchingIds.has(item.id),
    );
    const addedUnread = matching.filter(
      (item) =>
        isVisibleNotification(item) &&
        item.unread &&
        !existingUnreadIds.has(item.id),
    ).length;

    queryClient.setQueryData<InfiniteData<NotificationsPageResult>>(queryKey, {
      ...old,
      pages: [
        {
          ...firstPage,
          items: [...matching, ...dedupedFirstItems],
          unreadCount: firstPage.unreadCount + addedUnread,
        },
        ...restPages.map((page) => ({
          ...page,
          items: page.items.filter((item) => !matchingIds.has(item.id)),
        })),
      ],
    });
  }
}

export function useNotificationsInfiniteQuery(
  options: {
    status?: NotificationFilterStatus;
    groupId?: string;
    limit?: number;
    enabled?: boolean;
  } = {},
) {
  const {
    status = 'all',
    groupId,
    limit = DEFAULT_PAGE_LIMIT,
    enabled = true,
  } = options;

  const query = useInfiniteQuery({
    queryKey: notificationKeys.list({ status, groupId, limit }),
    queryFn: ({ pageParam, signal }) =>
      getNotifications(
        {
          cursorId: pageParam,
          limit,
          status,
          groupId,
        },
        signal,
      ),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore && lastPage.nextCursor !== null
        ? lastPage.nextCursor
        : undefined,
    enabled,
    staleTime: 30_000,
  });

  const overrides = useNotificationPreferencesStore((state) => state.overrides);

  const { items, latestUnreadCount } = useMemo(() => {
    const result: NotificationItem[] = [];
    const seen = new Set<string>();
    let unread = 0;
    for (const page of query.data?.pages ?? []) {
      for (const rawItem of page.items) {
        if (seen.has(rawItem.id)) continue;
        seen.add(rawItem.id);
        if (!isVisibleNotification(rawItem)) continue;
        if (
          !isNotificationEventEnabled(overrides, 'WEBSOCKET', rawItem.event)
        ) {
          continue;
        }
        result.push(rawItem);
        if (rawItem.unread) unread += 1;
      }
    }
    return {
      items: result,
      latestUnreadCount: query.data ? unread : undefined,
    };
  }, [overrides, query.data]);

  return {
    ...query,
    items,
    latestUnreadCount,
  };
}

export function useUnreadNotificationsCount(groupId?: string, enabled = true) {
  return useQuery({
    queryKey: notificationKeys.unreadCount(groupId),
    queryFn: ({ signal }) => getUnreadNotificationsCount(groupId, signal),
    enabled,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => markNotificationsRead(0),
    onSuccess: (result) => {
      queryClient.setQueriesData<UnreadCountResult>(
        { queryKey: notificationKeys.unreadCounts() },
        (prev) => (prev ? { ...prev, unreadCount: 0 } : result),
      );
      queryClient.setQueryData<UnreadCountResult>(
        notificationKeys.unreadCount(),
        result,
      );
      updateCachedLists(queryClient, (old) => ({
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          unreadCount: 0,
          items: page.items.map((entry) =>
            entry.unread ? { ...entry, unread: false } : entry,
          ),
        })),
      }));
      toast.success('همه اعلانات به‌عنوان خوانده‌شده علامت‌گذاری شدند.');
    },
    onError: (error) => {
      showNotificationError(error, 'علامت‌گذاری همه اعلانات انجام نشد.');
    },
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteNotificationById(id),
    onSuccess: (_, id) => {
      let deletedWasUnread = false;
      let deletedGroupId: string | undefined;
      updateCachedLists(queryClient, (old) => {
        const target = old.pages
          .flatMap((page) => page.items)
          .find((entry) => entry.id === id);
        const hadUnreadTarget = Boolean(target?.unread);
        if (hadUnreadTarget) {
          deletedWasUnread = true;
          deletedGroupId ??= target?.groupId ?? undefined;
        }
        return {
          ...old,
          pages: old.pages.map((page, index) => ({
            ...page,
            unreadCount:
              index === 0 && hadUnreadTarget
                ? Math.max(0, page.unreadCount - 1)
                : page.unreadCount,
            items: page.items.filter((entry) => entry.id !== id),
          })),
        };
      });
      if (deletedWasUnread) {
        const decrement = (prev?: UnreadCountResult) =>
          prev
            ? { ...prev, unreadCount: Math.max(0, prev.unreadCount - 1) }
            : prev;
        queryClient.setQueryData<UnreadCountResult>(
          notificationKeys.unreadCount(),
          decrement,
        );
        if (deletedGroupId) {
          queryClient.setQueryData<UnreadCountResult>(
            notificationKeys.unreadCount(deletedGroupId),
            decrement,
          );
        }
      }
      toast.info('اعلان حذف شد.');
    },
    onError: (error) => {
      showNotificationError(error, 'حذف اعلان انجام نشد.');
    },
  });
}

function isPreferencesEndpointUnavailable(error: unknown): boolean {
  return (
    error instanceof NotificationError &&
    (error.status === 404 || error.status === 405 || error.status === 501)
  );
}

export function useNotificationPreferencesQuery(enabled = true) {
  const accountId = useAuthStore((state) => state.user?.id);
  const applyServerPreferences = useNotificationPreferencesStore(
    (state) => state.applyServerPreferences,
  );

  return useQuery({
    queryKey: notificationKeys.accountPreferences(accountId),
    queryFn: async ({ signal }) => {
      try {
        const items = await getNotificationPreferences(undefined, signal);
        if (!signal.aborted && useAuthStore.getState().user?.id === accountId) {
          applyServerPreferences(items);
        }
        return { synced: true as const, items };
      } catch (error) {
        if (isPreferencesEndpointUnavailable(error)) {
          return { synced: false as const, items: [] };
        }
        throw error;
      }
    },
    enabled: enabled && Boolean(accountId),
    staleTime: 60_000,
    retry: false,
  });
}

export function useUpdateNotificationPreference() {
  const queryClient = useQueryClient();
  const setEventEnabled = useNotificationPreferencesStore(
    (state) => state.setEventEnabled,
  );

  return useMutation({
    mutationFn: async (variables: {
      platform: NotificationPlatform;
      event: string;
      enabled: boolean;
    }) => {
      try {
        await upsertNotificationPreference(variables);
        return { synced: true as const };
      } catch (error) {
        if (isPreferencesEndpointUnavailable(error)) {
          return { synced: false as const };
        }
        throw error;
      }
    },
    onMutate: (variables) => {
      const accountId = useAuthStore.getState().user?.id;
      const prevEnabled = isNotificationEventEnabled(
        useNotificationPreferencesStore.getState().overrides,
        variables.platform,
        variables.event,
      );
      setEventEnabled(variables.platform, variables.event, variables.enabled);
      return { prevEnabled, accountId };
    },
    onSuccess: (result, _variables, context) => {
      if (
        !context?.accountId ||
        context.accountId !== useAuthStore.getState().user?.id
      )
        return;
      if (result.synced) {
        void queryClient.invalidateQueries({
          queryKey: notificationKeys.accountPreferences(context.accountId),
        });
      }
    },
    onError: (error, variables, context) => {
      if (
        !context?.accountId ||
        context.accountId !== useAuthStore.getState().user?.id
      )
        return;
      setEventEnabled(variables.platform, variables.event, context.prevEnabled);
      showNotificationError(error, 'ذخیره تنظیمات اعلان انجام نشد.');
    },
  });
}

export function useBatchUpdateNotificationPreferences() {
  const queryClient = useQueryClient();
  const setPlatformEventsEnabled = useNotificationPreferencesStore(
    (state) => state.setPlatformEventsEnabled,
  );
  const applyServerPreferences = useNotificationPreferencesStore(
    (state) => state.applyServerPreferences,
  );

  return useMutation({
    mutationFn: async (variables: {
      platform: NotificationPlatform;
      enabled: boolean;
    }) => {
      const items = getToggleableNotificationEvents(variables.platform).map(
        (event) => ({
          platform: variables.platform,
          event,
          enabled: variables.enabled,
        }),
      );
      try {
        const updated = await batchUpsertNotificationPreferences(items);
        return { synced: true as const, items: updated };
      } catch (error) {
        if (isPreferencesEndpointUnavailable(error)) {
          return { synced: false as const, items: [] };
        }
        throw error;
      }
    },
    onMutate: (variables) => {
      const accountId = useAuthStore.getState().user?.id;
      const prevOverrides = {
        ...useNotificationPreferencesStore.getState().overrides[
          variables.platform
        ],
      };
      setPlatformEventsEnabled(variables.platform, variables.enabled);
      return { prevOverrides, accountId };
    },
    onSuccess: (result, _variables, context) => {
      if (
        !context?.accountId ||
        context.accountId !== useAuthStore.getState().user?.id
      )
        return;
      if (result.synced) {
        applyServerPreferences(result.items);
        queryClient.setQueryData(
          notificationKeys.accountPreferences(context.accountId),
          {
            synced: true as const,
            items: result.items,
          },
        );
      }
    },
    onError: (error, variables, context) => {
      if (
        !context?.accountId ||
        context.accountId !== useAuthStore.getState().user?.id
      )
        return;
      const { enableAllForPlatform, setEventEnabled } =
        useNotificationPreferencesStore.getState();
      enableAllForPlatform(variables.platform);
      for (const [event, enabled] of Object.entries(context.prevOverrides)) {
        setEventEnabled(variables.platform, event, enabled);
      }
      showNotificationError(error, 'ذخیره تنظیمات اعلان انجام نشد.');
    },
  });
}

export function useResetNotificationPreferences() {
  const queryClient = useQueryClient();
  const enableAllForPlatform = useNotificationPreferencesStore(
    (state) => state.enableAllForPlatform,
  );

  return useMutation({
    mutationFn: async (platform: NotificationPlatform) => {
      try {
        await resetNotificationPreferences(platform);
        return { synced: true as const };
      } catch (error) {
        if (isPreferencesEndpointUnavailable(error)) {
          return { synced: false as const };
        }
        throw error;
      }
    },
    onMutate: (platform) => {
      const accountId = useAuthStore.getState().user?.id;
      const prevOverrides = {
        ...useNotificationPreferencesStore.getState().overrides[platform],
      };
      enableAllForPlatform(platform);
      return { prevOverrides, accountId };
    },
    onSuccess: (result, _variables, context) => {
      if (
        !context?.accountId ||
        context.accountId !== useAuthStore.getState().user?.id
      )
        return;
      if (result.synced) {
        void queryClient.invalidateQueries({
          queryKey: notificationKeys.accountPreferences(context.accountId),
        });
      }
      toast.success('همه اعلانات این بخش فعال شدند.');
    },
    onError: (error, platform, context) => {
      if (
        !context?.accountId ||
        context.accountId !== useAuthStore.getState().user?.id
      )
        return;
      const setEventEnabled =
        useNotificationPreferencesStore.getState().setEventEnabled;
      for (const [event, enabled] of Object.entries(context.prevOverrides)) {
        setEventEnabled(platform, event, enabled);
      }
      showNotificationError(error, 'بازگردانی تنظیمات اعلان انجام نشد.');
    },
  });
}
