import { ArrowRight } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { NotificationSettingsPanel } from '@/app/components/NotificationSettingsPanel';
import { NOTIFICATION_SETTINGS_DESKTOP_QUERY } from '@/features/notifications/hooks/use-open-notification-settings';
import { useMediaQuery } from '@/hooks/use-media-query';
import { Component as NotificationsPage } from './notifications';

export function Component() {
  const location = useLocation();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery(NOTIFICATION_SETTINGS_DESKTOP_QUERY);

  function handleBack() {
    const state: unknown = location.state;
    if (
      state &&
      typeof state === 'object' &&
      'fromNotificationEntry' in state &&
      state.fromNotificationEntry === true
    ) {
      void navigate(-1);
      return;
    }

    void navigate('..', { relative: 'path', replace: true });
  }

  if (isDesktop) {
    return (
      <>
        <NotificationsPage />
        <NotificationSettingsPanel
          dialog={{
            open: true,
            onOpenChange: (open) => {
              if (!open) handleBack();
            },
          }}
        />
      </>
    );
  }

  return (
    <div className="min-h-full bg-white md:rounded-2xl">
      <header className="sticky top-0 z-10 border-b border-primary-20/70 bg-white md:rounded-t-2xl">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-2.5">
          <button
            type="button"
            aria-label="بازگشت"
            onClick={handleBack}
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-primary-80 transition-colors hover:bg-primary-10/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
          <h1 className="text-sm font-extrabold text-primary-80 sm:text-base">
            تنظیمات اعلانات
          </h1>
        </div>
      </header>
      <div className="mx-auto max-w-3xl pb-5">
        <NotificationSettingsPanel />
      </div>
    </div>
  );
}
