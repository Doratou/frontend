import { useState } from 'react';
import { NotificationSettingsDialog } from '@/features/notifications/components/NotificationSettingsDialog';
import { NotificationSettingsView } from '@/features/notifications/components/NotificationSettingsView';
import { TelegramLinkDialog } from '@/features/telegram/components/TelegramLinkDialog';
import { useTelegramStatusQuery } from '@/features/telegram/hooks/use-telegram';

export function NotificationSettingsPanel({
  dialog,
}: {
  dialog?: { open: boolean; onOpenChange: (open: boolean) => void };
}) {
  const [telegramLinkOpen, setTelegramLinkOpen] = useState(false);
  const telegramStatus = useTelegramStatusQuery({
    enabled: dialog?.open ?? true,
  });
  const settings = (
    <>
      <NotificationSettingsView
        isTelegramConnected={telegramStatus.data?.linked}
        onConnectTelegram={() => setTelegramLinkOpen(true)}
      />
      <TelegramLinkDialog
        open={telegramLinkOpen}
        onOpenChange={setTelegramLinkOpen}
      />
    </>
  );

  return dialog ? (
    <NotificationSettingsDialog {...dialog}>
      {settings}
    </NotificationSettingsDialog>
  ) : (
    settings
  );
}
