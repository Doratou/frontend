import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from '@/stores/auth-store';
import {
  isMandatoryNotificationEvent,
  NOTIFICATION_EVENT_POLICIES,
} from '../notifications.config';
import type {
  NotificationPlatform,
  NotificationPreferenceItem,
} from '../types';

export type PlatformEventOverrides = Record<
  NotificationPlatform,
  Record<string, boolean>
>;

const EMPTY_OVERRIDES: PlatformEventOverrides = {
  WEBSOCKET: {},
  TELEGRAM: {},
};

export interface NotificationPreferencesStore {
  overrides: PlatformEventOverrides;
  accountId: string | null;
  overridesByAccount: Record<string, PlatformEventOverrides>;
  selectAccount: (accountId: string | null) => void;
  setEventEnabled: (
    platform: NotificationPlatform,
    event: string,
    enabled: boolean,
  ) => void;
  setPlatformEventsEnabled: (
    platform: NotificationPlatform,
    enabled: boolean,
  ) => void;
  applyServerPreferences: (
    items: NotificationPreferenceItem[],
    platform?: NotificationPlatform,
  ) => void;
  enableAllForPlatform: (platform: NotificationPlatform) => void;
  enableAll: () => void;
}

export const useNotificationPreferencesStore =
  create<NotificationPreferencesStore>()(
    persist(
      (set) => {
        const updateOverrides = (
          update: (state: NotificationPreferencesStore) => {
            overrides: PlatformEventOverrides;
          },
        ) =>
          set((state) => {
            if (!state.accountId) return state;
            const { overrides } = update(state);
            return {
              overrides,
              overridesByAccount: {
                ...state.overridesByAccount,
                [state.accountId]: overrides,
              },
            };
          });
        return {
          accountId: useAuthStore.getState().user?.id ?? null,
          overrides: EMPTY_OVERRIDES,
          overridesByAccount: {},
          selectAccount: (accountId) =>
            set((state) => ({
              accountId,
              overrides: accountId
                ? (state.overridesByAccount[accountId] ?? EMPTY_OVERRIDES)
                : EMPTY_OVERRIDES,
            })),
          setEventEnabled: (platform, event, enabled) => {
            if (!enabled && isMandatoryNotificationEvent(platform, event)) {
              return;
            }
            updateOverrides((state) => {
              const nextPlatform = { ...state.overrides[platform] };
              if (enabled) {
                delete nextPlatform[event];
              } else {
                nextPlatform[event] = false;
              }
              return {
                overrides: {
                  ...state.overrides,
                  [platform]: nextPlatform,
                },
              };
            });
          },
          setPlatformEventsEnabled: (platform, enabled) => {
            updateOverrides((state) => {
              if (enabled) {
                return {
                  overrides: {
                    ...state.overrides,
                    [platform]: {},
                  },
                };
              }
              const nextPlatform: Record<string, boolean> = {};
              for (const policy of NOTIFICATION_EVENT_POLICIES) {
                if (
                  policy.platforms.includes(platform) &&
                  !policy.mandatoryOn.includes(platform)
                ) {
                  nextPlatform[policy.event] = false;
                }
              }
              return {
                overrides: {
                  ...state.overrides,
                  [platform]: nextPlatform,
                },
              };
            });
          },
          applyServerPreferences: (items, platform) => {
            updateOverrides((state) => {
              const next: PlatformEventOverrides = {
                WEBSOCKET:
                  platform === undefined || platform === 'WEBSOCKET'
                    ? {}
                    : { ...state.overrides.WEBSOCKET },
                TELEGRAM:
                  platform === undefined || platform === 'TELEGRAM'
                    ? {}
                    : { ...state.overrides.TELEGRAM },
              };

              for (const item of items) {
                if (
                  !item.enabled &&
                  !isMandatoryNotificationEvent(item.platform, item.event)
                ) {
                  next[item.platform][item.event] = false;
                }
              }

              return { overrides: next };
            });
          },
          enableAllForPlatform: (platform) =>
            updateOverrides((state) => ({
              overrides: {
                ...state.overrides,
                [platform]: {},
              },
            })),
          enableAll: () =>
            updateOverrides(() => ({ overrides: EMPTY_OVERRIDES })),
        };
      },
      {
        name: 'dorato:notification-preferences-v3',
        partialize: (state) => ({
          overridesByAccount: state.overridesByAccount,
        }),
        merge: (persisted, current) => {
          const saved = persisted as
            Partial<NotificationPreferencesStore> | undefined;
          const overridesByAccount = saved?.overridesByAccount ?? {};
          return {
            ...current,
            overridesByAccount,
            overrides: current.accountId
              ? (overridesByAccount[current.accountId] ?? EMPTY_OVERRIDES)
              : EMPTY_OVERRIDES,
          };
        },
      },
    ),
  );

useAuthStore.subscribe((state, previous) => {
  const accountId = state.user?.id ?? null;
  if (accountId !== (previous.user?.id ?? null)) {
    useNotificationPreferencesStore.getState().selectAccount(accountId);
  }
});

export function isNotificationEventEnabled(
  overrides: PlatformEventOverrides,
  platform: NotificationPlatform,
  event: string,
): boolean {
  if (isMandatoryNotificationEvent(platform, event)) return true;
  return overrides[platform]?.[event] !== false;
}

export function countDisabledEventsForPlatform(
  overrides: PlatformEventOverrides,
  platform: NotificationPlatform,
): number {
  return NOTIFICATION_EVENT_POLICIES.filter(
    (policy) =>
      policy.platforms.includes(platform) &&
      !policy.mandatoryOn.includes(platform) &&
      overrides[platform]?.[policy.event] === false,
  ).length;
}

export function countTotalDisabledEvents(
  overrides: PlatformEventOverrides,
): number {
  return (
    countDisabledEventsForPlatform(overrides, 'WEBSOCKET') +
    countDisabledEventsForPlatform(overrides, 'TELEGRAM')
  );
}
