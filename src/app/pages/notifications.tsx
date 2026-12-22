import { useState } from 'react';
import { NotificationsPageView } from '@/features/notifications/components/NotificationsPageView';
import { TelegramLinkDialog } from '@/features/telegram/components/TelegramLinkDialog';
import { useTelegramStatusQuery } from '@/features/telegram/hooks/use-telegram';

export function Component() {
  const [telegramLinkOpen, setTelegramLinkOpen] = useState(false);
  const telegramStatusQuery = useTelegramStatusQuery();

  return (
    <>
      <NotificationsPageView
        isTelegramConnected={telegramStatusQuery.data?.linked}
        isTelegramStatusLoading={
          telegramStatusQuery.isLoading && !telegramStatusQuery.data
        }
        onConnectTelegram={() => setTelegramLinkOpen(true)}
      />

      <TelegramLinkDialog
        open={telegramLinkOpen}
        onOpenChange={setTelegramLinkOpen}
      />
    </>
  );
}
