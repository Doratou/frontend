import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useMediaQuery } from '@/hooks/use-media-query';

export const NOTIFICATION_SETTINGS_DESKTOP_QUERY = '(min-width: 1024px)';

export function useOpenNotificationSettings(path: string) {
  const navigate = useNavigate();
  const isDesktop = useMediaQuery(NOTIFICATION_SETTINGS_DESKTOP_QUERY);
  const [dialogOpen, setDialogOpen] = useState(false);

  function openSettings() {
    if (isDesktop) {
      setDialogOpen(true);
    } else {
      void navigate(path, { state: { fromNotificationEntry: true } });
    }
  }

  return {
    isDesktop,
    dialogOpen: isDesktop && dialogOpen,
    setDialogOpen,
    openSettings,
  };
}
