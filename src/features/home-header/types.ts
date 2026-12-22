import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface HomeHeaderUser {
  displayName: string;
  contactLabel?: string | null;
  avatarUrl?: string | null;
  fallbackAvatarUrl?: string | null;
  avatarSeed?: string | null;
  avatarPresetId?: string | null;
  walletBalance?: number;
}

export type HeaderNotificationType = 'info' | 'join_request';

export interface HeaderNotificationItem {
  id: string;
  type: HeaderNotificationType;
  title: string;
  description: string;
  unread?: boolean;
}

export interface HomeHeaderProps {
  title?: string;
  icon?: LucideIcon;
  user: HomeHeaderUser;
  hasUnread?: boolean;
  onOpenMobileMenu?: () => void;
  profileMenu?: ReactNode;
  notificationsMenu?: ReactNode;
  onNotificationsOpenChange?: (open: boolean) => void;
  className?: string;
}
