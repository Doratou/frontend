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
  onNavigate,
}: {
  enabled?: boolean;
  getAccessToken?: () => Promise<string | null>;
  onNavigate?: (to: string) => void;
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
  const onNavigateRef = useRef(onNavigate);
  useEffect(() => {
    getAccessTokenRef.current = getAccessToken;
  }, [getAccessToken]);
  useEffect(() => {
    onNavigateRef.current = onNavigate;
  }, [onNavigate]);
  const reconnectAttemptRef = useRef(0);
  const hasConnectedBeforeRef = useRef(false);

  useEffect(() => {
    if (!enabled || !sessionKey) return;

    let socket: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let syncTimer: number | null = null;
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
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return;
      }
      const delay = Math.min(
        INITIAL_RECONNECT_MS * 2 ** reconnectAttemptRef.current,
        MAX_RECONNECT_MS,
      );
      reconnectAttemptRef.current += 1;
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
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return;
      }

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

      if (disposed) return;
      if (!token) {
        if (useAuthStore.getState().status === 'authenticated') {
          scheduleReconnect();
        }
        return;
      }

      let wsUrl: string;
      try {
        wsUrl = buildNotificationsWsUrl(token);
      } catch {
        return;
      }

      const ws = new WebSocket(wsUrl);
      socket = ws;

      ws.onopen = () => {
        if (disposed || socket !== ws) {
          ws.close(1000, 'component unmounted');
          return;
        }
        reconnectAttemptRef.current = 0;
        if (hasConnectedBeforeRef.current) {
          scheduleSync();
        }
        hasConnectedBeforeRef.current = true;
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
          const rawSuggestionId = data?.suggestion_id;
          const suggestionId =
            typeof rawSuggestionId === 'number' &&
            Number.isFinite(rawSuggestionId)
              ? rawSuggestionId
              : typeof rawSuggestionId === 'string' && rawSuggestionId.trim()
                ? rawSuggestionId.trim()
                : null;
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
              action: groupId
                ? {
                    label: 'مشاهده',
                    onClick: () => {
                      onNavigateRef.current?.(
                        `/group/${encodeURIComponent(groupId)}/assistant?tab=checklist`,
                      );
                    },
                  }
                : undefined,
            });
          } else {
            toast.success(
              cityName
                ? `پیشنهاد سفر «${cityName}» آماده شد`
                : 'پیشنهاد سفر همیار آماده شد',
              {
                description: 'لیست وسایل و پیشنهادهای سفر آماده مشاهده است.',
                action:
                  groupId && suggestionId
                    ? {
                        label: 'مشاهده',
                        onClick: () => {
                          onNavigateRef.current?.(
                            `/group/${encodeURIComponent(groupId)}/assistant?tab=checklist&suggestionId=${encodeURIComponent(String(suggestionId))}`,
                          );
                        },
                      }
                    : undefined,
              },
            );
          }
        }

        if (!isHiddenNotificationEvent(event, extractEventGroupId(data))) {
          scheduleSync(true);
        }
      };

      ws.onclose = (closeEvent) => {
        if (disposed || socket !== ws) return;
        if (import.meta.env.DEV) {
          console.warn('[WS] Closed:', closeEvent.code, closeEvent.reason);
        }
        ws.onopen = null;
        ws.onmessage = null;
        ws.onclose = null;
        ws.onerror = null;
        socket = null;
        scheduleReconnect();
      };
    };

    const handleVisibilityOrOnline = () => {
      if (disposed || document.visibilityState !== 'visible') return;
      const isSocketOpen = socket?.readyState === WebSocket.OPEN;
      const isSocketActive =
        isSocketOpen || socket?.readyState === WebSocket.CONNECTING;
      if (!isSocketOpen) {
        scheduleSync();
      }
      if (!isSocketActive && !connectInFlight) {
        clearReconnectTimer();
        reconnectAttemptRef.current = 0;
        void connect();
      }
    };

    void connect();
    window.addEventListener('online', handleVisibilityOrOnline);
    document.addEventListener('visibilitychange', handleVisibilityOrOnline);

    return () => {
      disposed = true;
      hasConnectedBeforeRef.current = false;
      reconnectAttemptRef.current = 0;
      window.removeEventListener('online', handleVisibilityOrOnline);
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityOrOnline,
      );
      clearReconnectTimer();
      if (syncTimer !== null) window.clearTimeout(syncTimer);
      if (socket) {
        const currentSocket = socket;
        socket = null;
        currentSocket.onmessage = null;
        currentSocket.onclose = null;
        currentSocket.onerror = null;
        if (currentSocket.readyState === WebSocket.OPEN) {
          currentSocket.onopen = null;
          currentSocket.close(1000, 'component unmounted');
        } else if (currentSocket.readyState === WebSocket.CONNECTING) {
          currentSocket.onopen = () => {
            currentSocket.close(1000, 'component unmounted');
          };
        } else {
          currentSocket.onopen = null;
        }
      }
    };
  }, [enabled, sessionKey, queryClient]);
}
