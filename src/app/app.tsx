import { lazy, Suspense, useEffect } from 'react';
import { RouterProvider } from 'react-router/dom';
import { AppProviders } from './providers';
import { router } from './router';
import { ErrorBoundary } from '@/components/error-boundary';
import { getValidAccessToken } from '@/features/auth/api/auth-api';
import { isAuthPreview } from '@/features/auth/api/preview-session';
import { useNotificationsRealtime } from '@/features/notifications/hooks/use-notifications-realtime';
import { useGroupEntryStore } from '@/stores/group-entry-store';

const GroupEntryPortal = lazy(() =>
  import('@/features/groups/components/GroupEntryPortal').then((m) => ({
    default: m.GroupEntryPortal,
  })),
);

function GroupWorldPreloader() {
  const phase = useGroupEntryStore((state) => state.phase);

  useEffect(() => {
    if (phase === 'entering') {
      void import('@/app/layouts/GroupLayout');
      void import('@/app/pages/group/dashboard');
    }
  }, [phase]);

  if (phase === 'idle') return null;

  return (
    <Suspense fallback={null}>
      <GroupEntryPortal />
    </Suspense>
  );
}

function NotificationsRealtimeBridge() {
  useNotificationsRealtime({
    enabled: !isAuthPreview,
    getAccessToken: getValidAccessToken,
    onNavigate: (to) => {
      void router.navigate(to);
    },
  });
  return null;
}

export function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <NotificationsRealtimeBridge />
        <GroupWorldPreloader />
        <RouterProvider router={router} />
      </AppProviders>
    </ErrorBoundary>
  );
}
