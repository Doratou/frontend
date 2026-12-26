import React from 'react';
import { Outlet, useMatch } from 'react-router';
import type { HomeHeaderProps } from '@/features/home-header/types';
import {
  Sidebar,
  type SidebarProps,
} from '@/features/sidebar/components/Sidebar';
import { useGroupEntryStore } from '@/stores/group-entry-store';
import { AppHomeHeader } from './AppHomeHeader';
import { RoleGuard } from './RoleGuard';

export interface AppLayoutProps {
  children?: React.ReactNode;
  sidebarProps?: SidebarProps;
  headerProps?: Partial<HomeHeaderProps>;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  sidebarProps,
  headerProps,
}) => {
  const entryPhase = useGroupEntryStore((state) => state.phase);
  const isNotificationSettings = useMatch('/home/notification/settings');
  const isReceding = entryPhase === 'entering' || entryPhase === 'bridging';

  return (
    <RoleGuard>
      <div
        dir="rtl"
        className="fixed inset-0 box-border h-dvh w-full overflow-hidden overscroll-none bg-white md:bg-[#f3f0ff]"
      >
        <div
          className={`box-border flex size-full items-stretch gap-0 p-0 transition-[transform,opacity] duration-340 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:gap-2.5 md:p-4 ${
            isReceding
              ? 'scale-[0.97] opacity-45 motion-reduce:scale-100 motion-reduce:opacity-100'
              : 'scale-100 opacity-100'
          }`}
        >
          {/* Sidebar container: desktop rail visible >= md, mobile drawer rendered as fixed overlay */}
          <div className="h-full min-h-0 shrink-0">
            <Sidebar page="homepage" {...sidebarProps} />
          </div>

          {/* Main area: grows smoothly when sidebar collapses */}
          <main className="flex min-h-0 min-w-0 flex-1 flex-col md:gap-2.5">
            {isNotificationSettings ? (
              <div className="hidden md:block">
                <AppHomeHeader headerProps={headerProps} />
              </div>
            ) : (
              <AppHomeHeader headerProps={headerProps} />
            )}
            <div
              className={`min-h-0 flex-1 [scrollbar-width:none] overflow-x-hidden overflow-y-auto overscroll-contain [-ms-overflow-style:none] md:px-0.5 md:pt-1 md:pb-2.5 [&::-webkit-scrollbar]:hidden ${isNotificationSettings ? '' : 'px-4 pt-3 pb-4'}`}
            >
              {children ?? <Outlet />}
            </div>
          </main>
        </div>
      </div>
    </RoleGuard>
  );
};

export default AppLayout;
