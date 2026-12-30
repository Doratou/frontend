import { lazy, Suspense, useSyncExternalStore } from 'react';
import { onlineManager } from '@tanstack/react-query';
import { PageLoading } from '@/components/custom/page-loading';
import { ProfileOfflineView } from '@/features/profile/components/profile-offline-view';

const OnlineProfile = lazy(() => import('./profile'));
const subscribeToOnline = (onChange: () => void) =>
  onlineManager.subscribe(onChange);
const isOnline = () => onlineManager.isOnline();

export function ProfileRoute() {
  const online = useSyncExternalStore(subscribeToOnline, isOnline, () => true);
  if (!online) return <ProfileOfflineView />;

  return (
    <Suspense fallback={<PageLoading />}>
      <OnlineProfile />
    </Suspense>
  );
}
