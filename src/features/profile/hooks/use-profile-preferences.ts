import { useState } from 'react';
import { toast } from '@/components/custom/toast';
import type { ProfilePreferences } from '../types';

const PREFERENCES_STORAGE_KEY = 'dorato:profile-preferences';
const DEFAULT_PREFERENCES: ProfilePreferences = {
  appNotifications: true,
  telegramNotifications: false,
};

function readStoredPreferences(): ProfilePreferences {
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<ProfilePreferences>;
    return {
      appNotifications:
        typeof parsed.appNotifications === 'boolean'
          ? parsed.appNotifications
          : DEFAULT_PREFERENCES.appNotifications,
      telegramNotifications:
        typeof parsed.telegramNotifications === 'boolean'
          ? parsed.telegramNotifications
          : DEFAULT_PREFERENCES.telegramNotifications,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function useProfilePreferences() {
  const [preferences, setPreferences] = useState<ProfilePreferences>(
    readStoredPreferences,
  );

  const handleChangePreference = <K extends keyof ProfilePreferences>(
    key: K,
    value: ProfilePreferences[K],
  ) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors in restricted browsing modes.
      }
      return next;
    });
  };

  const handleToggleTelegram = () => {
    toast.info('اتصال مستقیم ربات تلگرام به‌زودی فعال می‌شود.');
  };

  return {
    preferences,
    handleChangePreference,
    handleToggleTelegram,
  };
}
