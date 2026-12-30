import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { installAuthHeaders } from '@/features/auth/api/auth-api';
import { authKeys } from '@/features/auth/api/query-keys';
import {
  readOfflineSession,
  subscribeOfflineSession,
} from '@/lib/offline-session';
import offlineSettings from '@/lib/offline-settings.json';
import { syncShareInboxSession } from '@/lib/shared-media';
import { clearAccountOfflineData, useAuthStore } from '@/stores/auth-store';

export function AuthSession() {
  const client = useQueryClient();
  useEffect(installAuthHeaders, []);
  useEffect(() => {
    function syncStoredSession(event: StorageEvent) {
      if (
        event.storageArea !== window.localStorage ||
        (event.key !== null && event.key !== offlineSettings.authKey)
      ) {
        return;
      }
      const stored = window.localStorage.getItem(offlineSettings.authKey);
      if (stored === null) {
        useAuthStore.getState().clearSession();
        return;
      }
      try {
        const persisted = JSON.parse(stored) as {
          state?: { user?: { id?: string } | null };
        } | null;
        // Rehydrating a routine same-account write replaces token references
        // that the auth client uses to track requests already in progress.
        if (persisted?.state?.user?.id === useAuthStore.getState().user?.id) {
          return;
        }
        void useAuthStore.persist.rehydrate();
      } catch {
        // Ignore malformed storage events.
      }
    }
    window.addEventListener('storage', syncStoredSession);
    return () => window.removeEventListener('storage', syncStoredSession);
  }, []);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let disposed = false;
    function watchExpiry() {
      stop?.();
      if (disposed) return;
      stop = subscribeOfflineSession(() => {
        syncShareInboxSession();
        const current = useAuthStore.getState();
        if (
          current.tokens &&
          current.tokens.refreshTokenExpiresAt <= Date.now() &&
          !readOfflineSession()
        ) {
          current.clearSession();
        }
      });
    }
    const unsubscribe = useAuthStore.subscribe((state, previous) => {
      if (
        state.tokens !== previous.tokens ||
        state.user?.id !== previous.user?.id
      ) {
        queueMicrotask(watchExpiry);
      }
    });
    watchExpiry();
    return () => {
      disposed = true;
      stop?.();
      unsubscribe();
    };
  }, []);
  useEffect(
    () =>
      useAuthStore.subscribe((state, previous) => {
        if (state.user?.id === previous.user?.id) return;
        if (previous.user?.id) clearAccountOfflineData(previous.user.id);
        client.removeQueries({
          predicate: (query) => query.queryKey[0] !== authKeys.all[0],
        });
      }),
    [client],
  );
  return null;
}
