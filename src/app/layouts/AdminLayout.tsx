import React from 'react';
import { Outlet, useLocation } from 'react-router';
import { ChartLine, type LucideIcon } from 'lucide-react';
import { useAttachmentUrl } from '@/hooks/use-attachment-url';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { useLogout } from '@/features/auth/hooks/use-logout';
import { HomeHeader } from '@/features/home-header/components/HomeHeader';
import { ProfileMenu } from '@/features/home-header/components/ProfileMenu';
import {
  Sidebar,
  type SidebarProps,
} from '@/features/sidebar/components/Sidebar';
import { SIDEBAR_NAV_ITEMS } from '@/features/sidebar/components/sidebar.config';
import { useAuthStore } from '@/stores/auth-store';
import { useSidebarStore } from '@/stores/sidebar-store';

interface AdminRouteMeta {
  title: string;
  icon: LucideIcon;
}

const DEFAULT_ADMIN_META: AdminRouteMeta = {
  title: 'آمار سامانه',
  icon: ChartLine,
};

const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/admin';

const ADMIN_ROUTE_META: Record<string, AdminRouteMeta> = Object.fromEntries(
  SIDEBAR_NAV_ITEMS.admin.map((item) => [
    normalizePath(item.href),
    { title: item.label, icon: item.icon },
  ]),
);

function resolveAdminHeaderMeta(pathname: string): AdminRouteMeta {
  const normalized = normalizePath(pathname);
  const exact = ADMIN_ROUTE_META[normalized];
  if (exact) return exact;

  const matched = Object.entries(ADMIN_ROUTE_META).find(
    ([path]) => path !== '/admin' && normalized.startsWith(`${path}/`),
  );
  return matched ? matched[1] : DEFAULT_ADMIN_META;
}

export interface AdminLayoutProps {
  children?: React.ReactNode;
  sidebarProps?: SidebarProps;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  sidebarProps,
}) => {
  const location = useLocation();
  const authUser = useAuthStore((state) => state.user);
  const openMobileSidebar = useSidebarStore((state) => state.openMobile);
  const { logout, isLoggingOut } = useLogout();

  const avatarAttachmentId =
    authUser?.avatarAttachmentId != null
      ? String(authUser.avatarAttachmentId)
      : null;
  const { data: avatarUrl } = useAttachmentUrl(avatarAttachmentId);

  const user = {
    displayName: authUser?.displayName ?? 'ادمین دوراتو',
    contactLabel:
      authUser?.phone?.trim() || authUser?.email?.trim() || 'admin@dorato.ir',
    avatarUrl,
    fallbackAvatarUrl: avatarAttachmentId
      ? getAttachmentDownloadUrl(avatarAttachmentId)
      : null,
    walletBalance: authUser?.wallet ?? 0,
  };

  const routeMeta = resolveAdminHeaderMeta(location.pathname);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 box-border h-dvh w-full overflow-hidden overscroll-none bg-white md:bg-[#f3f0ff]"
    >
      <div className="box-border flex size-full items-stretch gap-0 p-0 md:gap-2.5 md:p-4">
        {/* Sidebar container: desktop rail visible >= md, mobile drawer rendered as fixed overlay */}
        <div className="h-full min-h-0 shrink-0">
          <Sidebar page="admin" {...sidebarProps} />
        </div>

        {/* Main area: grows smoothly when sidebar collapses */}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col md:gap-2.5">
          <HomeHeader
            title={routeMeta.title}
            icon={routeMeta.icon}
            user={user}
            onOpenMobileMenu={openMobileSidebar}
            profileMenu={
              <ProfileMenu
                user={user}
                profileHref="/admin/profile"
                walletHref="/admin/tokens"
                isLoggingOut={isLoggingOut}
                onLogout={logout}
              />
            }
          />
          <div className="min-h-0 flex-1 [scrollbar-width:none] overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-3 pb-4 [-ms-overflow-style:none] md:px-0.5 md:pt-1 md:pb-2.5 [&::-webkit-scrollbar]:hidden">
            {children ?? <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
