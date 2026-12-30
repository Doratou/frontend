import { useMemo } from 'react';
import { useLocation } from 'react-router';
import { Bell, Home, type LucideIcon } from 'lucide-react';
import { useAppBadge } from '@/hooks/use-app-badge';
import { useAttachmentUrl } from '@/hooks/use-attachment-url';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { useLogout } from '@/features/auth/hooks/use-logout';
import { useAuthStore } from '@/stores/auth-store';
import { useAvatarSelectionStore } from '@/stores/avatar-selection-store';
import { HomeHeader } from '@/features/home-header/components/HomeHeader';
import { NotificationsMenu } from '@/features/home-header/components/NotificationsMenu';
import { ProfileMenu } from '@/features/home-header/components/ProfileMenu';
import type { HomeHeaderProps } from '@/features/home-header/types';
import { projectNotificationPreview } from '@/features/notifications/format';
import {
  useNotificationsInfiniteQuery,
  useUnreadNotificationsCount,
} from '@/features/notifications/hooks/use-notifications';
import { SIDEBAR_NAV_ITEMS } from '@/features/sidebar/components/sidebar.config';
import { useSidebarStore } from '@/stores/sidebar-store';

interface RouteHeaderMeta {
  title: string;
  icon: LucideIcon;
}

const DEFAULT_HOME_META: RouteHeaderMeta = { title: 'خانه', icon: Home };
const HEADER_PREVIEW_LIMIT = 5;

const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/home';

const HOME_ROUTE_META: Record<string, RouteHeaderMeta> = {
  ...Object.fromEntries(
    SIDEBAR_NAV_ITEMS.homepage.map((item) => [
      normalizePath(item.href),
      { title: item.label, icon: item.icon },
    ]),
  ),
  '/home': DEFAULT_HOME_META,
  '/home/notification': { title: 'اعلانات', icon: Bell },
};

function resolveHomeHeaderMeta(pathname: string): RouteHeaderMeta {
  const normalized = normalizePath(pathname);
  const exact = HOME_ROUTE_META[normalized];
  if (exact) return exact;

  const matched = Object.entries(HOME_ROUTE_META).find(
    ([path]) => path !== '/home' && normalized.startsWith(`${path}/`),
  );
  return matched ? matched[1] : DEFAULT_HOME_META;
}

export interface AppHomeHeaderProps {
  headerProps?: Partial<HomeHeaderProps>;
}

export function AppHomeHeader({ headerProps }: AppHomeHeaderProps) {
  const location = useLocation();
  const authUser = useAuthStore((state) => state.user);
  const savedPresetId = useAvatarSelectionStore((state) =>
    authUser?.id ? (state.selectedPresetIds[authUser.id] ?? null) : null,
  );
  const accessToken = useAuthStore(
    (state) => state.tokens?.accessToken ?? null,
  );
  const openMobileSidebar = useSidebarStore((state) => state.openMobile);
  const { logout, isLoggingOut } = useLogout();

  const {
    items: notificationItems,
    latestUnreadCount,
    isLoading: isNotificationsLoading,
  } = useNotificationsInfiniteQuery({
    enabled: Boolean(accessToken),
  });
  const { data: unreadCount } = useUnreadNotificationsCount(
    undefined,
    Boolean(accessToken),
  );

  const avatarAttachmentId =
    authUser?.avatarAttachmentId != null
      ? String(authUser.avatarAttachmentId)
      : null;
  const { data: avatarUrl } = useAttachmentUrl(avatarAttachmentId);

  const totalUnread = unreadCount?.unreadCount ?? latestUnreadCount;
  const hasUnread = (totalUnread ?? 0) > 0;
  useAppBadge(totalUnread);

  const headerNotifications = useMemo(
    () => projectNotificationPreview(notificationItems, HEADER_PREVIEW_LIMIT),
    [notificationItems],
  );

  const user = {
    displayName: authUser?.displayName ?? 'کاربر دوراتو',
    contactLabel: authUser?.phone?.trim() || authUser?.email?.trim() || null,
    avatarUrl,
    fallbackAvatarUrl: avatarAttachmentId
      ? getAttachmentDownloadUrl(avatarAttachmentId)
      : null,
    avatarSeed: authUser?.id ?? null,
    avatarPresetId: savedPresetId,
    walletBalance: authUser?.wallet ?? 0,
  };

  const routeMeta = resolveHomeHeaderMeta(location.pathname);
  const isProfileSubSection =
    normalizePath(location.pathname).endsWith('/profile') &&
    new URLSearchParams(location.search).has('section');

  return (
    <HomeHeader
      title={routeMeta.title}
      icon={routeMeta.icon}
      user={user}
      hasUnread={hasUnread}
      onOpenMobileMenu={openMobileSidebar}
      className={isProfileSubSection ? 'max-md:hidden' : undefined}
      profileMenu={
        <ProfileMenu
          user={user}
          isLoggingOut={isLoggingOut}
          onLogout={logout}
        />
      }
      notificationsMenu={
        <NotificationsMenu
          notifications={headerNotifications}
          isLoading={isNotificationsLoading}
        />
      }
      {...headerProps}
    />
  );
}
