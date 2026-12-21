import { create } from 'zustand';
import { persist } from 'zustand/middleware';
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
      (set) => ({
        overrides: { WEBSOCKET: {}, TELEGRAM: {} },
        setEventEnabled: (platform, event, enabled) => {
          if (!enabled && isMandatoryNotificationEvent(platform, event)) {
            return;
          }
          set((state) => {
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
          set((state) => {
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
          set((state) => {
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
          set((state) => ({
            overrides: {
              ...state.overrides,
              [platform]: {},
            },
          })),
        enableAll: () =>
          set({
            overrides: { WEBSOCKET: {}, TELEGRAM: {} },
          }),
      }),
      {
        name: 'dorato:notification-preferences-v2',
        partialize: (state) => ({
          overrides: state.overrides,
        }),
        merge: (persisted, current) => {
          const persistedState = persisted as
            Partial<NotificationPreferencesStore> | undefined;
          return {
            ...current,
            overrides: {
              ...EMPTY_OVERRIDES,
              WEBSOCKET: { ...persistedState?.overrides?.WEBSOCKET },
              TELEGRAM: { ...persistedState?.overrides?.TELEGRAM },
            },
          };
        },
      },
    ),
  );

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
