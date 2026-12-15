import { useEffect } from 'react';
import { GROUP_HEADER_ASSETS } from '@/features/groups/components/groupHeaderAssets';
import { GroupsView } from '@/features/groups/components/list/GroupsView';

// Exported as `Component` so React Router's `lazy` picks it up.
export function Component() {
  useEffect(() => {
    void import('@/app/layouts/GroupLayout');
    void import('@/app/pages/group/dashboard');
    // Pre-decode the shared camp banner so frame 1 of the portal dive stays at 60fps.
    const bannerPreload = new Image();
    bannerPreload.src = GROUP_HEADER_ASSETS.banner;
    void bannerPreload.decode?.().catch(() => {});
  }, []);

  return <GroupsView />;
}
