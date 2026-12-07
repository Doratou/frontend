import { CalendarDays, ImageIcon, Users } from 'lucide-react';
import type { FeatureCard, Plan } from './types';

export const plans: readonly Plan[] = [
  {
    id: 'standard',
    name: 'اکیپ عادی',
    price: 'رایگان',
    caption: 'برای شروع و همه‌ی برنامه‌ها',
    rows: [
      { label: 'ابزارهای اصلی', value: true },
      { label: 'فضای تصاویر', value: '۱۰۰ مگابایت' },
      { label: 'تبلیغات', value: 'غیرمزاحم' },
      { label: 'اعلان‌های تلگرام', value: 'فقط دنگ' },
      { label: 'همیار هوشمند', value: false },
    ],
  },
  {
    id: 'premium',
    name: 'اکیپ پرمیوم',
    price: 'هزینه‌ی متغیر',
    caption: 'بر اساس اعضا، حافظه و روزهای اکیپ شما',
    rows: [
      { label: 'ابزارهای اصلی', value: true },
      { label: 'فضای تصاویر', value: 'متناسب با نیاز' },
      { label: 'تبلیغات', value: 'بدون تبلیغ' },
      { label: 'اعلان‌های تلگرام', value: 'دنگ + سامانه' },
      { label: 'همیار هوشمند', value: true },
    ],
  },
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
