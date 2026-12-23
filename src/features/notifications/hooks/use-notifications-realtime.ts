import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { useAuthStore } from '@/stores/auth-store';
import { isHiddenNotificationEvent, wsEnvelopeSchema } from '../api/contracts';
import {
  buildNotificationsWsUrl,
  syncNotifications,
} from '../api/notifications-api';
import { notificationKeys } from '../api/query-keys';
import {
  getHighestCachedNotificationId,
  mergeSyncedNotificationsIntoCache,
} from './use-notifications';

const INITIAL_RECONNECT_MS = 1_000;
const MAX_RECONNECT_MS = 30_000;
const CONNECT_TIMEOUT_MS = 15_000;
const SYNC_DEBOUNCE_MS = 180;

function extractEventGroupId(
  data: Record<string, unknown> | undefined,
): string | null {
  const rawGroupId = data?.group_id;
  if (typeof rawGroupId === 'number' && Number.isFinite(rawGroupId)) {
    return String(rawGroupId);
  }
  if (typeof rawGroupId === 'string' && rawGroupId.trim()) {
    return rawGroupId.trim();
  }
  return null;
}

export function useNotificationsRealtime({
  enabled = true,
  getAccessToken,
}: {
  enabled?: boolean;
  getAccessToken?: () => Promise<string | null>;
} = {}) {
  const queryClient = useQueryClient();
  const sessionKey = useAuthStore((state) =>
    state.status === 'authenticated' &&
    state.user?.id &&
    state.tokens?.accessToken
      ? state.user.id
      : null,
  );
  const getAccessTokenRef = useRef(getAccessToken);
  useEffect(() => {
    getAccessTokenRef.current = getAccessToken;
  }, [getAccessToken]);
  useEffect(() => {
    if (!enabled || !sessionKey) return;

    let socket: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let connectTimer: number | null = null;
    let syncTimer: number | null = null;
    let reconnectDelay = INITIAL_RECONNECT_MS;
    let needsCatchUp = false;
    let connectInFlight = false;
    let syncInFlight = false;
    let pendingSync = false;
    let pendingForceInvalidate = false;
    let disposed = false;

    const clearReconnectTimer = () => {
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    const clearConnectTimer = () => {
      if (connectTimer === null) return;
      window.clearTimeout(connectTimer);
      connectTimer = null;
    };

    const disconnectSocket = () => {
      clearConnectTimer();
      const current = socket;
      socket = null;
      if (!current) return;

      current.onopen = null;
      current.onmessage = null;
      current.onclose = null;
      if (current.readyState < WebSocket.CLOSING) current.close(1000);
    };

    const runSync = async (forceListInvalidateOnEmpty = false) => {
      if (disposed) return;
      if (syncInFlight) {
        pendingSync = true;
        if (forceListInvalidateOnEmpty) pendingForceInvalidate = true;
        return;
      }
      syncInFlight = true;
      try {
        const sinceId = getHighestCachedNotificationId(queryClient);
        if (sinceId > 0) {
          const synced = await syncNotifications({ sinceId });
          if (!disposed && synced.items.length > 0) {
            mergeSyncedNotificationsIntoCache(queryClient, synced.items);
          } else if (
            !disposed &&
            forceListInvalidateOnEmpty &&
            synced.items.length === 0
          ) {
            void queryClient.invalidateQueries({
              queryKey: notificationKeys.lists(),
            });
          }
          if (!disposed && synced.hasMore) {
            void queryClient.invalidateQueries({
              queryKey: notificationKeys.lists(),
            });
          }
        } else {
          void queryClient.invalidateQueries({
            queryKey: notificationKeys.lists(),
          });
        }
        if (!disposed) {
          void queryClient.invalidateQueries({
            queryKey: notificationKeys.unreadCounts(),
          });
        }
      } catch {
        // Fallback to standard React Query refetch when sync fails transiently.
        if (!disposed) {
          void queryClient.invalidateQueries({
            queryKey: notificationKeys.lists(),
          });
          void queryClient.invalidateQueries({
            queryKey: notificationKeys.unreadCounts(),
          });
        }
      } finally {
        syncInFlight = false;
        if (pendingSync && !disposed) {
          const forceNext = pendingForceInvalidate;
          pendingSync = false;
          pendingForceInvalidate = false;
          void runSync(forceNext);
        }
      }
    };

    const scheduleSync = (forceListInvalidateOnEmpty = false) => {
      if (disposed) return;
      if (forceListInvalidateOnEmpty) pendingForceInvalidate = true;
      if (syncTimer !== null) window.clearTimeout(syncTimer);
      syncTimer = window.setTimeout(() => {
        syncTimer = null;
        const force = pendingForceInvalidate;
        pendingForceInvalidate = false;
        void runSync(force);
      }, SYNC_DEBOUNCE_MS);
    };

    const scheduleReconnect = () => {
      if (disposed || reconnectTimer !== null) return;
      needsCatchUp = true;
      if (!navigator.onLine) return;

      const delay = reconnectDelay * (0.8 + 0.2 * Math.random());
      reconnectDelay = Math.min(reconnectDelay * 2, MAX_RECONNECT_MS);
      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null;
        void connect();
      }, delay);
    };

    const connect = async () => {
      if (disposed || connectInFlight) return;
      if (
        socket &&
        (socket.readyState === WebSocket.OPEN ||
          socket.readyState === WebSocket.CONNECTING)
      ) {
        return;
      }
      if (!navigator.onLine) return;

      connectInFlight = true;
      let token: string | null;
      try {
        token = getAccessTokenRef.current
          ? await getAccessTokenRef.current()
          : (useAuthStore.getState().tokens?.accessToken ?? null);
      } catch {
        token = null;
      } finally {
        connectInFlight = false;
      }

      if (disposed || !navigator.onLine) return;
      if (!token) {
        if (useAuthStore.getState().status === 'authenticated') {
          scheduleReconnect();
        }
        return;
      }

      let ws: WebSocket;
      try {
        ws = new WebSocket(buildNotificationsWsUrl(token));
      } catch {
        scheduleReconnect();
        return;
      }

      socket = ws;
      connectTimer = window.setTimeout(() => {
        disconnectSocket();
        scheduleReconnect();
      }, CONNECT_TIMEOUT_MS);

      ws.onopen = () => {
        if (disposed || socket !== ws) return;
        clearConnectTimer();
        reconnectDelay = INITIAL_RECONNECT_MS;
        if (needsCatchUp) {
          needsCatchUp = false;
          scheduleSync();
        }
      };

      ws.onmessage = (messageEvent) => {
        if (
          disposed ||
          socket !== ws ||
          typeof messageEvent.data !== 'string'
        ) {
          return;
        }
        let parsedJson: unknown;
        try {
          parsedJson = JSON.parse(messageEvent.data);
        } catch {
          return;
        }
        const parsed = wsEnvelopeSchema.safeParse(parsedJson);
        if (!parsed.success) {
          if (import.meta.env.DEV) {
            console.warn(
              '[WS] Unrecognized message envelope:',
              parsedJson,
              parsed.error.issues,
            );
          }
          return;
        }

        const { event } = parsed.data;
        const data = parsed.data.data ?? undefined;
        if (event.startsWith('ws.')) {
          return;
        }
        if (event === 'token.price_updated') {
          void queryClient.invalidateQueries({
            queryKey: ROOT_QUERY_KEYS.wallet,
          });
          void queryClient.invalidateQueries({
            queryKey: ROOT_QUERY_KEYS.premium,
          });
          return;
        }
        if (event === 'telegram.verified') {
          const telegramUserId =
            typeof data?.telegram_user_id === 'number' ||
            typeof data?.telegram_user_id === 'string'
              ? String(data.telegram_user_id)
              : null;
          const telegramChatId =
            typeof data?.chat_id === 'number' ||
            typeof data?.chat_id === 'string'
              ? String(data.chat_id)
              : null;
          queryClient.setQueryData(
            [...ROOT_QUERY_KEYS.telegram, 'status'],
            (prev: { botUsername?: string | null } | undefined) => ({
              linked: true,
              telegramUserId,
              telegramChatId,
              botUsername: prev?.botUsername ?? null,
            }),
          );
          void queryClient.invalidateQueries({
            queryKey: ROOT_QUERY_KEYS.telegram,
          });
          void queryClient.invalidateQueries({
            queryKey: ROOT_QUERY_KEYS.profile,
          });
          void queryClient.invalidateQueries({
            queryKey: ROOT_QUERY_KEYS.wallet,
          });
          void queryClient.invalidateQueries({
            queryKey: ROOT_QUERY_KEYS.notificationPreferences,
          });
          return;
        }

        if (event === 'group.invite_received') {
          void queryClient.invalidateQueries({
            queryKey: ROOT_QUERY_KEYS.groupInvitations,
          });
        } else if (
          event === 'group.member_joined' ||
          event === 'group.member_left'
        ) {
          const groupId = extractEventGroupId(data);
          void queryClient.invalidateQueries({
            queryKey: ROOT_QUERY_KEYS.groupLists,
          });
          if (groupId) {
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.groupSettings(groupId),
            });
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.groupMembers(groupId),
            });
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.dongGroup(groupId),
            });
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.premiumGroup(groupId),
            });
          } else {
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.dong,
            });
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.premium,
            });
          }
        } else if (
          event === 'friend_request.received' ||
          event === 'friend_request.responded'
        ) {
          void queryClient.invalidateQueries({
            queryKey: ROOT_QUERY_KEYS.friends,
          });
          if (event === 'friend_request.responded') {
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.groupFriends,
            });
          }
        } else if (event === 'settlement.paid') {
          const groupId = extractEventGroupId(data);
          if (groupId) {
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.dongOverview(groupId),
            });
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.dongSettlements(groupId),
            });
          } else {
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.dong,
            });
          }
        } else if (event === 'hamyar.trip_suggestion_ready') {
          const groupId = extractEventGroupId(data);
          const status = typeof data?.status === 'string' ? data.status : null;
          const cityName =
            typeof data?.city_name === 'string' && data.city_name.trim()
              ? data.city_name.trim()
              : null;
          const errorMessage =
            typeof data?.error_message === 'string' && data.error_message.trim()
              ? data.error_message.trim()
              : null;

          if (groupId) {
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.assistantSuggestions(groupId),
            });
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.assistantSuggestion(groupId),
            });
          } else {
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.assistant,
            });
          }

          if (status === 'FAILED') {
            toast.error('آماده‌سازی پیشنهاد سفر ناموفق بود', {
              description:
                errorMessage ?? 'لطفاً دوباره درخواست پیشنهاد سفر ثبت کنید.',
            });
          } else {
            toast.success(
              cityName
                ? `پیشنهاد سفر «${cityName}» آماده شد`
                : 'پیشنهاد سفر همیار آماده شد',
              {
                description: 'لیست وسایل و پیشنهادهای سفر آماده مشاهده است.',
              },
            );
          }
        }

        if (!isHiddenNotificationEvent(event)) {
          scheduleSync(true);
        }
      };

      ws.onclose = () => {
        if (disposed || socket !== ws) return;
        disconnectSocket();
        scheduleReconnect();
      };
    };

    const handleOffline = () => {
      needsCatchUp = true;
      clearReconnectTimer();
      disconnectSocket();
    };

    const handleOnline = () => {
      clearReconnectTimer();
      void connect();
    };

    const handleVisibility = () => {
      if (document.visibilityState !== 'visible' || !navigator.onLine) return;
      if (socket?.readyState === WebSocket.OPEN) return;
      scheduleSync();
      if (reconnectTimer === null) void connect();
    };

    void connect();
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      disposed = true;
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
      clearReconnectTimer();
      if (syncTimer !== null) window.clearTimeout(syncTimer);
      disconnectSocket();
    };
  }, [enabled, sessionKey, queryClient]);
}
