import { useEffect } from 'react';
import { RouterProvider } from 'react-router/dom';
import { AppProviders } from '@/app/providers';
import { router } from '@/app/router';
import { ErrorBoundary } from '@/components/error-boundary';
import { GroupEntryPortal } from '@/features/groups/components/GroupEntryPortal';
import { useGroupEntryStore } from '@/stores/group-entry-store';

function GroupWorldPreloader() {
  const phase = useGroupEntryStore((state) => state.phase);

  useEffect(() => {
    if (phase === 'entering') {
      void import('@/app/layouts/GroupLayout');
      void import('@/app/pages/group/dashboard');
    }
  }, [phase]);

  return null;
}

export function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <GroupWorldPreloader />
        <RouterProvider router={router} />
        <GroupEntryPortal />
      </AppProviders>
    </ErrorBoundary>
  );
}
