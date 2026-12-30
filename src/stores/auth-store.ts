import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { clearAppBadge } from '@/lib/app-badge';
import { clearOfflineAvatar } from '@/lib/offline-avatar';
import { clearOfflineChecklists } from '@/lib/offline-checklists';
import { recordShareLogin, syncShareInboxSession } from '@/lib/shared-media';
import offlineSettings from '@/lib/offline-settings.json';
import type { AuthTokens, SessionUser, SystemRole } from '@/lib/auth-types';

export type AuthSessionStatus = 'unknown' | 'authenticated' | 'unauthenticated';

export function clearAccountOfflineData(ownerId?: string) {
  clearOfflineChecklists(ownerId);
  clearOfflineAvatar(ownerId);
  clearAppBadge();
}

interface AuthState {
  user: SessionUser | null;
  tokens: AuthTokens | null;
  status: AuthSessionStatus;
  systemRole: SystemRole | null;
  setUser: (user: SessionUser) => void;
  setSession: (user: SessionUser, tokens: AuthTokens) => void;
  setTokens: (tokens: AuthTokens) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      status: 'unauthenticated',
      systemRole: null,
      setUser: (user) => {
        const previousOwner = get().user?.id;
        if (previousOwner !== user.id) clearAccountOfflineData(previousOwner);
        set({
          user,
          status: 'authenticated',
          systemRole: user.systemRole,
        });
      },
      setSession: (user, tokens) => {
        const previousOwner = get().user?.id;
        if (!previousOwner)
          recordShareLogin(user.id, tokens.refreshTokenExpiresAt);
        if (previousOwner !== user.id) clearAccountOfflineData(previousOwner);
        set({
          user,
          tokens,
          status: 'authenticated',
          systemRole: user.systemRole,
        });
      },
      setTokens: (tokens) => set({ tokens }),
      clearSession: () => {
        const ownerId = get().user?.id;
        set({
          user: null,
          tokens: null,
          status: 'unauthenticated',
          systemRole: null,
        });
        clearAccountOfflineData(ownerId);
        syncShareInboxSession();
      },
    }),
    {
      name: offlineSettings.authKey,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => {
        const hasValidSession = Boolean(
          state.tokens && state.tokens.refreshTokenExpiresAt > Date.now(),
        );
        if (!hasValidSession) {
          return {
            user: null,
            tokens: null,
            status: 'unauthenticated' as const,
            systemRole: null,
          };
        }
        return {
          user: state.user,
          tokens: state.tokens,
          status: 'authenticated' as const,
          systemRole: state.user?.systemRole ?? null,
        };
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const hasValidTokens = Boolean(
          state.tokens && state.tokens.refreshTokenExpiresAt > Date.now(),
        );
        if (!hasValidTokens || !state.user) {
          if (
            state.user ||
            state.tokens ||
            state.status !== 'unauthenticated' ||
            state.systemRole !== null
          ) {
            state.clearSession();
          }
        }
      },
    },
  ),
);
