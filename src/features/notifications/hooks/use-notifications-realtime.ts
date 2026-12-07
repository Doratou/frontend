import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { toast } from '@/components/custom/toast';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { wsEnvelopeSchema } from '../api/contracts';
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
  accessToken,
  enabled = true,
}: {
  accessToken: string | null;
  enabled?: boolean;
}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);
  const reconnectAttemptRef = useRef(0);
  const hasConnectedBeforeRef = useRef(false);

  useEffect(() => {
    if (!enabled || !accessToken) return;

    let socket: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let syncTimer: number | null = null;
    let syncInFlight = false;
    let pendingSync = false;
    let disposed = false;

    const runSync = async () => {
      if (disposed) return;
      if (syncInFlight) {
        pendingSync = true;
        return;
      }
      syncInFlight = true;
      try {
        const sinceId = getHighestCachedNotificationId(queryClient);
        if (sinceId > 0) {
          const synced = await syncNotifications({ sinceId });
          if (!disposed && synced.items.length > 0) {
            mergeSyncedNotificationsIntoCache(queryClient, synced.items);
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
            queryKey: notificationKeys.unreadCounts(),
          });
        }
      } finally {
        syncInFlight = false;
        if (pendingSync && !disposed) {
          pendingSync = false;
          void runSync();
        }
      }
    };

    const scheduleSync = () => {
      if (disposed) return;
      if (syncTimer !== null) window.clearTimeout(syncTimer);
      syncTimer = window.setTimeout(() => {
        syncTimer = null;
        void runSync();
      }, SYNC_DEBOUNCE_MS);
    };

    const connect = () => {
      if (disposed) return;
      let wsUrl: string;
      try {
        wsUrl = buildNotificationsWsUrl(accessToken);
      } catch {
        return;
      }

      const ws = new WebSocket(wsUrl);
      socket = ws;

      ws.onmessage = (messageEvent) => {
        if (typeof messageEvent.data !== 'string') return;
        let parsedJson: unknown;
        try {
          parsedJson = JSON.parse(messageEvent.data);
        } catch {
          return;
        }
        const parsed = wsEnvelopeSchema.safeParse(parsedJson);
        if (!parsed.success) return;

        const { event, data } = parsed.data;
        if (event === 'ws.connected') {
          reconnectAttemptRef.current = 0;
          if (hasConnectedBeforeRef.current) {
            scheduleSync();
          }
          hasConnectedBeforeRef.current = true;
          return;
        }

        if (event.startsWith('ws.') || event === 'token.price_updated') {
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
          } else {
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.dong,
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
                      void navigateRef.current(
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
                          void navigateRef.current(
                            `/group/${encodeURIComponent(groupId)}/assistant?tab=checklist&suggestionId=${encodeURIComponent(String(suggestionId))}`,
                          );
                        },
                      }
                    : undefined,
              },
            );
          }
        }

        scheduleSync();
      };

      ws.onclose = (closeEvent) => {
        if (disposed || socket !== ws) return;
        socket = null;
        // 1000 = Normal Closure; do not auto-reconnect on intentional close.
        if (closeEvent.code === 1000) return;
        const delay = Math.min(
          INITIAL_RECONNECT_MS * 2 ** reconnectAttemptRef.current,
          MAX_RECONNECT_MS,
        );
        reconnectAttemptRef.current += 1;
        reconnectTimer = window.setTimeout(() => {
          reconnectTimer = null;
          connect();
        }, delay);
      };
    };

    const handleVisibilityOrOnline = () => {
      if (document.visibilityState !== 'visible') return;
      const isSocketOpen = socket?.readyState === WebSocket.OPEN;
      if (!isSocketOpen) {
        scheduleSync();
      }
      if (!socket && reconnectTimer === null && !disposed) {
        reconnectAttemptRef.current = 0;
        connect();
      }
    };

    connect();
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
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      if (syncTimer !== null) window.clearTimeout(syncTimer);
      if (socket) {
        socket.close(1000, 'component unmounted');
        socket = null;
      }
    };
  }, [accessToken, enabled, queryClient]);
}
