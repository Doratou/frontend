import type { FooterGroup, SectionId } from './types';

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

export const footerGroups: readonly FooterGroup[] = [
  {
    title: 'محصول',
    links: navLinks.map(({ label, id }) => ({ label, sectionId: id })),
  },
  {
    title: 'بیشتر',
    links: [
      { label: 'ربات تلگرام', href: telegramBot.url },
      { label: 'شرایط استفاده', to: '/terms' },
      { label: 'حریم خصوصی', to: '/privacy' },
    ],
  },
];
