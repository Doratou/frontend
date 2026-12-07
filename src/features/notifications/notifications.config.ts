import {
  BarChart2,
  Bell,
  CheckSquare,
  Gift,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { NotificationCategory } from './types';

export interface NotificationCategoryMeta {
  label: string;
  icon: LucideIcon;
  tileClass: string;
  iconClass: string;
}

export const NOTIFICATION_CATEGORY_META: Record<
  NotificationCategory,
  NotificationCategoryMeta
> = {
  join_request: {
    label: 'دعوت به اکیپ',
    icon: Users,
    tileClass: 'bg-accent-10',
    iconClass: 'text-accent-60',
  },
  friend_request: {
    label: 'درخواست دوستی',
    icon: UserPlus,
    tileClass: 'bg-secondary-10',
    iconClass: 'text-secondary-70',
  },
  lottery: {
    label: 'قرعه‌کشی',
    icon: Gift,
    tileClass: 'bg-success-10',
    iconClass: 'text-success-60',
  },
  poll: {
    label: 'نظرسنجی',
    icon: BarChart2,
    tileClass: 'bg-info-10',
    iconClass: 'text-info-50',
  },
  checklist: {
    label: 'چک‌لیست',
    icon: CheckSquare,
    tileClass: 'bg-primary-20',
    iconClass: 'text-primary-70',
  },
  wallet: {
    label: 'تسویه و کیف پول',
    icon: Wallet,
    tileClass: 'bg-secondary-10',
    iconClass: 'text-secondary-70',
  },
  announcement: {
    label: 'اعلان اکیپ',
    icon: Bell,
    tileClass: 'bg-primary-20',
    iconClass: 'text-primary-70',
  },
};
