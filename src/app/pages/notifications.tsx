import { NotificationSettingsPanel } from '@/app/components/NotificationSettingsPanel';
import { NotificationsPageView } from '@/features/notifications/components/NotificationsPageView';
import { useOpenNotificationSettings } from '@/features/notifications/hooks/use-open-notification-settings';

export function Component() {
  const settings = useOpenNotificationSettings('settings');
  return (
    <>
      <NotificationsPageView
        isDesktop={settings.isDesktop}
        onOpenSettings={settings.openSettings}
      />
      <NotificationSettingsPanel
        dialog={{
          open: settings.dialogOpen,
          onOpenChange: settings.setDialogOpen,
        }}
      />
    </>
  );
}
