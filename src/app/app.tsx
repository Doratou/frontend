import { lazy, Suspense, useEffect } from 'react';
import { RouterProvider } from 'react-router/dom';
import { AppProviders } from './providers';
import { router } from './router';
import { ErrorBoundary } from '@/components/error-boundary';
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

export function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <GroupWorldPreloader />
        <RouterProvider router={router} />
      </AppProviders>
    </ErrorBoundary>
  );
}
