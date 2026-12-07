import type { FooterGroup, LegalDoc, LegalDocKey, SectionId } from './types';

export const telegramBot = {
  handle: '@dorato_app_bot',
  url: 'https://t.me/dorato_app_bot',
} as const;

export const sectionIds = {
  features: 'features',
  how: 'how-it-works',
  plans: 'plans',
  faq: 'faq',
} as const;

export const navLinks: readonly { label: string; id: SectionId }[] = [
  { label: 'امکانات', id: sectionIds.features },
  { label: 'چطور کار می‌کند', id: sectionIds.how },
  { label: 'پلن‌ها', id: sectionIds.plans },
  { label: 'سوالات متداول', id: sectionIds.faq },
];

export const legalDocs: Record<LegalDocKey, LegalDoc> = {
  terms: {
    title: 'شرایط استفاده از دوراتو',
    updatedAt: 'آخرین به‌روزرسانی: ۱۴۰۵',
    sections: [
      {
        heading: 'کاربری سامانه',
        body: 'دوراتو برای هماهنگی برنامه‌های گروهی، تقسیم هزینه‌ها (دنگ)، نظرسنجی و مدیریت چک‌لیست اکیپ‌ها طراحی شده است. مسئولیت صحت مبالغ ثبت‌شده و تسویه حساب واقعی بر عهدهٔ اعضای اکیپ است.',
      },
      {
        heading: 'حساب کاربری و اکیپ‌ها',
        body: 'نگهداری محرمانگی رمز عبور و لینک‌های دعوت اکیپ بر عهدهٔ کاربر است. اکیپ‌های تسویه‌شده به‌صورت آرشیو قابل مشاهده باقی می‌مانند.',
      },
    ],
  },
  privacy: {
    title: 'حریم خصوصی در دوراتو',
    updatedAt: 'آخرین به‌روزرسانی: ۱۴۰۵',
    sections: [
      {
        heading: 'اطلاعات جمع‌آوری‌شده',
        body: 'فقط اطلاعات لازم برای ورود و نمایش حساب (نام، ایمیل یا شماره تماس و تصویر پروفایل در صورت انتخاب) ذخیره می‌شوند. اطلاعات موقعیت جغرافیایی در دستیار سفر صرفاً برای دریافت پیش‌بینی آب‌وهوا به کار می‌روند.',
      },
      {
        heading: 'دسترسی و اعلان‌ها',
        body: 'فایل‌های رسید و تصاویر اکیپ فقط برای اعضای مجاز همان اکیپ قابل دسترسی هستند و اتصال به ربات تلگرام تنها با تأیید مستقیم خود کاربر انجام می‌شود.',
      },
    ],
  },
};

export const footerGroups: readonly FooterGroup[] = [
  {
    title: 'محصول',
    links: navLinks.map(({ label, id }) => ({ label, sectionId: id })),
  },
  {
    title: 'بیشتر',
    links: [
      { label: 'ربات تلگرام', href: telegramBot.url },
      { label: 'شرایط استفاده', legalKey: 'terms' },
      { label: 'حریم خصوصی', legalKey: 'privacy' },
    ],
  },
];
