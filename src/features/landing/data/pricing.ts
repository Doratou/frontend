import {
  Bell,
  Bot,
  CalendarDays,
  ImageIcon,
  Megaphone,
  Users,
  Wrench,
} from 'lucide-react';
import type { FeatureCard, Plan, PlanRow } from './types';

export const plans: readonly Plan[] = [
  { id: 'standard', name: 'اکیپ عادی', price: 'رایگان' },
  {
    id: 'premium',
    name: 'اکیپ پرمیوم',
    price: 'هزینه‌ی متغیر',
    caption: 'بر اساس اعضا، حافظه و روزهای اکیپ',
  },
];

export const planRows: readonly PlanRow[] = [
  { icon: Wrench, label: 'ابزارهای اصلی', standard: true, premium: true },
  {
    icon: ImageIcon,
    label: 'فضای تصاویر',
    standard: '۱۰۰ مگابایت',
    premium: 'متناسب با نیاز',
  },
  {
    icon: Megaphone,
    label: 'تبلیغات',
    standard: 'غیرمزاحم',
    premium: 'بدون تبلیغ',
  },
  {
    icon: Bell,
    label: 'اعلان‌های تلگرام',
    standard: 'فقط دنگ',
    premium: 'دنگ + سامانه',
  },
  { icon: Bot, label: 'همیار هوشمند', standard: false, premium: true },
];

export const pricingFactors: readonly FeatureCard[] = [
  {
    icon: Users,
    title: 'تعداد اعضا',
    text: 'هزینه بین آن‌ها تقسیم می‌شود',
  },
  {
    icon: ImageIcon,
    title: 'حجم حافظه',
    text: 'فضای مورد نیاز برای عکس‌ها',
  },
  {
    icon: CalendarDays,
    title: 'تعداد روزها',
    text: 'مدت فعال بودن پرمیوم',
  },
];
