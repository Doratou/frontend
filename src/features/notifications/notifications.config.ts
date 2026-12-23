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
import type {
  NotificationCategory,
  NotificationEventPolicy,
  NotificationPlatform,
} from './types';

export const NOTIFICATION_PLATFORM_META: Record<
  NotificationPlatform,
  { label: string; description: string }
> = {
  WEBSOCKET: {
    label: 'اعلانات وب‌سایت',
    description: 'اعلانات لحظه‌ای و فهرست اعلانات داخل برنامه',
  },
  TELEGRAM: {
    label: 'تلگرام',
    description: 'ارسال اعلانات از طریق ربات تلگرام دوراتو',
  },
};

/**
 * Mirrors backend notification_policy.go:
 * - WEBSOCKET: 20 supported (14 toggleable, 6 mandatory)
 * - TELEGRAM: 11 supported (6 toggleable, 5 mandatory)
 */
export const NOTIFICATION_EVENT_POLICIES: readonly NotificationEventPolicy[] = [
  // Mandatory across both WEBSOCKET & TELEGRAM
  {
    event: 'settlement.paid',
    category: 'wallet',
    label: 'پرداخت تسویه‌حساب',
    description: 'ثبت پرداخت دنگ یا تسویه مالی در اکیپ',
    platforms: ['WEBSOCKET', 'TELEGRAM'],
    mandatoryOn: ['WEBSOCKET', 'TELEGRAM'],
  },
  {
    event: 'settlement.debt_reminder',
    category: 'wallet',
    label: 'یادآوری بدهی تسویه',
    description: 'یادآوری بدهی‌های در انتظار پرداخت',
    platforms: ['WEBSOCKET', 'TELEGRAM'],
    mandatoryOn: ['WEBSOCKET', 'TELEGRAM'],
  },
  {
    event: 'settlement.review_reminder',
    category: 'wallet',
    label: 'یادآوری بررسی رسید',
    description: 'یادآوری رسیدهای در انتظار تأیید شما',
    platforms: ['WEBSOCKET', 'TELEGRAM'],
    mandatoryOn: ['WEBSOCKET', 'TELEGRAM'],
  },
  {
    event: 'group.announcement',
    category: 'announcement',
    label: 'اطلاعیه اکیپ',
    description: 'اعلان‌های مهم ادمین اکیپ برای همه اعضا',
    platforms: ['WEBSOCKET', 'TELEGRAM'],
    mandatoryOn: ['WEBSOCKET', 'TELEGRAM'],
  },
  {
    event: 'user.app_review_reminder',
    category: 'announcement',
    label: 'یادآوری ثبت نظر در دوراتو',
    description: 'درخواست ثبت امتیاز و بازخورد پس از ۳۰ روز استفاده',
    platforms: ['WEBSOCKET', 'TELEGRAM'],
    mandatoryOn: ['WEBSOCKET', 'TELEGRAM'],
  },
  // Mandatory on WEBSOCKET only
  {
    event: 'token.price_updated',
    category: 'wallet',
    label: 'تغییر قیمت توکن',
    description: 'به‌روزرسانی لحظه‌ای نرخ توکن و کیف پول',
    platforms: ['WEBSOCKET'],
    mandatoryOn: ['WEBSOCKET'],
  },

  // Toggleable on both WEBSOCKET & TELEGRAM
  {
    event: 'group.invite_received',
    category: 'join_request',
    label: 'دعوت به اکیپ',
    description: 'دریافت دعوت‌نامه عضویت در اکیپ جدید',
    platforms: ['WEBSOCKET', 'TELEGRAM'],
    mandatoryOn: [],
  },
  {
    event: 'friend_request.received',
    category: 'friend_request',
    label: 'درخواست دوستی جدید',
    description: 'وقتی کاربری برای شما درخواست دوستی می‌فرستد',
    platforms: ['WEBSOCKET', 'TELEGRAM'],
    mandatoryOn: [],
  },
  {
    event: 'friend_request.responded',
    category: 'friend_request',
    label: 'پاسخ درخواست دوستی',
    description: 'وقتی درخواست دوستی شما پذیرفته یا رد می‌شود',
    platforms: ['WEBSOCKET', 'TELEGRAM'],
    mandatoryOn: [],
  },
  {
    event: 'poll.created',
    category: 'poll',
    label: 'نظرسنجی جدید',
    description: 'ایجاد نظرسنجی تازه در اکیپ',
    platforms: ['WEBSOCKET', 'TELEGRAM'],
    mandatoryOn: [],
  },
  {
    event: 'admin_report.answered',
    category: 'announcement',
    label: 'پاسخ پشتیبانی',
    description: 'پاسخ ادمین به گزارش یا تیکت شما',
    platforms: ['WEBSOCKET', 'TELEGRAM'],
    mandatoryOn: [],
  },
  {
    event: 'settlement.dong_reminder',
    category: 'wallet',
    label: 'یادآوری دنگ اکیپ',
    description: 'یادآوری بدهی تسویه‌نشده به اعضای اکیپ‌های فعال',
    platforms: ['WEBSOCKET', 'TELEGRAM'],
    mandatoryOn: [],
  },

  // Toggleable on WEBSOCKET only
  {
    event: 'group.member_joined',
    category: 'join_request',
    label: 'عضویت عضو جدید',
    description: 'پیوستن عضو تازه به اکیپ‌های شما',
    platforms: ['WEBSOCKET'],
    mandatoryOn: [],
  },
  {
    event: 'group.member_left',
    category: 'join_request',
    label: 'خروج عضو از اکیپ',
    description: 'خروج یکی از اعضا از اکیپ',
    platforms: ['WEBSOCKET'],
    mandatoryOn: [],
  },
  {
    event: 'group.premium_expiring',
    category: 'join_request',
    label: 'نزدیک‌شدن پایان پریمیوم اکیپ',
    description: 'هشدار هنگام باقی‌ماندن کمتر از ۲۰ درصد مدت اشتراک پریمیوم اکیپ',
    platforms: ['WEBSOCKET'],
    mandatoryOn: [],
  },
  {
    event: 'poll.closed',
    category: 'poll',
    label: 'پایان نظرسنجی',
    description: 'بسته‌شدن نظرسنجی و اعلام نتیجه',
    platforms: ['WEBSOCKET'],
    mandatoryOn: [],
  },
  {
    event: 'draw.created',
    category: 'lottery',
    label: 'قرعه‌کشی جدید',
    description: 'ایجاد قرعه‌کشی تازه در اکیپ',
    platforms: ['WEBSOCKET'],
    mandatoryOn: [],
  },
  {
    event: 'draw.result',
    category: 'lottery',
    label: 'نتیجه قرعه‌کشی',
    description: 'اعلام برنده و نتیجه قرعه‌کشی',
    platforms: ['WEBSOCKET'],
    mandatoryOn: [],
  },
  {
    event: 'checklist.updated',
    category: 'checklist',
    label: 'تغییرات چک‌لیست',
    description: 'به‌روزرسانی موارد چک‌لیست اکیپ',
    platforms: ['WEBSOCKET'],
    mandatoryOn: [],
  },
  {
    event: 'hamyar.trip_suggestion_ready',
    category: 'checklist',
    label: 'پیشنهاد سفر همیار',
    description: 'آماده‌شدن لیست وسایل و پیشنهادهای سفر',
    platforms: ['WEBSOCKET'],
    mandatoryOn: [],
  },
];

export function isMandatoryNotificationEvent(
  platform: NotificationPlatform,
  event: string,
): boolean {
  const policy = NOTIFICATION_EVENT_POLICIES.find(
    (entry) => entry.event === event,
  );
  return policy ? policy.mandatoryOn.includes(platform) : false;
}

export function getToggleableNotificationEvents(
  platform: NotificationPlatform,
): string[] {
  return NOTIFICATION_EVENT_POLICIES.filter(
    (policy) =>
      policy.platforms.includes(platform) &&
      !policy.mandatoryOn.includes(platform),
  ).map((policy) => policy.event);
}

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
