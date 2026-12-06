import type { LucideIcon } from 'lucide-react';
import {
  Archive,
  BookHeart,
  CalendarDays,
  ChartNoAxesColumn,
  Coins,
  ImageIcon,
  LayoutGrid,
  Link2,
  SquareCheckBig,
  UserRound,
  Users,
  UsersRound,
  Wallet,
} from 'lucide-react';
import phoneMenuGroup from '@/assets/landing/phone-menu-group.webp';
import phoneMenuPersonal from '@/assets/landing/phone-menu-personal.webp';
import phonePolls from '@/assets/landing/phone-polls.webp';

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

export type SectionId = (typeof sectionIds)[keyof typeof sectionIds];

export const navLinks: readonly { label: string; id: SectionId }[] = [
  { label: 'امکانات', id: sectionIds.features },
  { label: 'چطور کار می‌کند', id: sectionIds.how },
  { label: 'پلن‌ها', id: sectionIds.plans },
  { label: 'سوالات متداول', id: sectionIds.faq },
];

export const heroImage = phonePolls;

export interface FeatureCard {
  icon: LucideIcon;
  title: string;
  text: string;
}

export const whyCards: readonly FeatureCard[] = [
  {
    icon: Link2,
    title: 'بدون نصب، فقط لینک',
    text: 'با یک لینک و رمز وارد می‌شوند؛ روی هر گوشی و مرورگری، بدون نصب برنامه.',
  },
  {
    icon: LayoutGrid,
    title: 'یک پلتفرم به‌جای چند ابزار',
    text: 'همه‌ی ابزارهای یک برنامه‌ی گروهی کنار هم‌اند؛ دیگر بین چند برنامه جابه‌جا نمی‌شوید.',
  },
  {
    icon: BookHeart,
    title: 'اکیپ موقت، خاطره ماندگار',
    text: 'بعد از تسویه، اکیپ آرشیو می‌شود و گروه مردهای در چت‌هایتان نمی‌ماند.',
  },
];

export interface ShowcaseBlock {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  // Items shown on the start side (right in RTL) and the end side (left).
  startItems: readonly FeatureCard[];
  endItems: readonly FeatureCard[];
}

export const showcaseBlocks: readonly ShowcaseBlock[] = [
  {
    id: 'personal',
    title: 'بخش شخصی؛ مرکز فرمان تو',
    subtitle:
      'از اینجا اکیپ‌ها، دوستان و کیف پولت را مدیریت می‌کنی؛ قبل و بعد از هر برنامه.',
    image: phoneMenuPersonal,
    imageAlt: 'منوی بخش شخصی دوراتو روی گوشی',
    startItems: [
      {
        icon: UsersRound,
        title: 'اکیپ‌ها',
        text: 'همه‌ی اکیپ‌هایت یک‌جاست؛ بعد از تسویه به آرشیو می‌روند و هر وقت خواستی مرورشان می‌کنی.',
      },
      {
        icon: Users,
        title: 'دوستان',
        text: 'دوستانت را اضافه و درخواست‌هایشان را مدیریت کن.',
      },
    ],
    endItems: [
      {
        icon: Wallet,
        title: 'کیف پول',
        text: 'توکن بخر و با آن اکیپ را پرمیوم کن؛ هزینه بین اعضا تقسیم می‌شود.',
      },
      {
        icon: UserRound,
        title: 'پروفایل',
        text: 'اطلاعات حسابت و اتصال به ربات تلگرام برای دریافت اعلان‌ها.',
      },
    ],
  },
  {
    id: 'group',
    title: 'داخل اکیپ؛ همه‌ی ابزارها کنار هم',
    subtitle:
      'هر برنامه یک اکیپ است و هر چه لازم دارد یک‌جا دارد، از دنگ تا عکس‌ها.',
    image: phoneMenuGroup,
    imageAlt: 'منوی ابزارهای داخل اکیپ دوراتو روی گوشی',
    startItems: [
      {
        icon: Coins,
        title: 'هزینه‌ها و دنگ',
        text: 'هر هزینه را ثبت کن؛ دوراتو سهم هر نفر را حساب می‌کند و بدهی‌ها را با کمترین تراکنش تسویه می‌کند.',
      },
      {
        icon: SquareCheckBig,
        title: 'چک‌لیست',
        text: 'وظیفه‌ها و وسایل را بین اعضا تقسیم کن تا چیزی فراموش نشود.',
      },
    ],
    endItems: [
      {
        icon: ChartNoAxesColumn,
        title: 'تصمیم‌گیری',
        text: 'با نظرسنجی زمان و مکان را تعیین کن و با گردونه‌ی قرعه‌کشی انتخاب‌های سخت را به شانس بسپار.',
      },
      {
        icon: ImageIcon,
        title: 'گالری',
        text: 'عکس‌های همه‌ی اعضا یک‌جا جمع می‌شود و بعد از تسویه در آرشیو می‌ماند.',
      },
    ],
  },
];

export const steps: readonly FeatureCard[] = [
  { icon: UsersRound, title: 'ساخت اکیپ', text: 'اکیپ‌تان را بسازید.' },
  {
    icon: Link2,
    title: 'دعوت',
    text: 'دوستان را اضافه کنید یا لینک و رمز بفرستید.',
  },
  {
    icon: Users,
    title: 'همکاری',
    text: 'هزینه، چک‌لیست، رأی و عکس؛ همه‌ی نیاز‌ها یک‌جا.',
  },
  {
    icon: Coins,
    title: 'تسویه',
    text: 'بدهی‌ها با کمترین تراکنش تسویه می‌شود.',
  },
  {
    icon: Archive,
    title: 'آرشیو',
    text: 'اکیپ بسته می‌شود و به‌عنوان آرشیو می‌ماند.',
  },
];

export type PlanTone = 'standard' | 'premium';

export interface PlanRow {
  label: string;
  // `true` renders a check, `false` renders a dash, strings render as text.
  value: boolean | string;
}

export interface Plan {
  id: PlanTone;
  name: string;
  price: string;
  caption: string;
  rows: readonly PlanRow[];
}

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

// TODO: confirm the FAQ answers (except the first) with the team before release.
export const faqs: readonly {
  question: string;
  answer: string;
  link?: { label: string; href: string };
}[] = [
  {
    question: 'برای استفاده از دوراتو باید برنامه نصب کنم؟',
    answer:
      'نه. دوراتو یک وب‌اپ است و روی مرورگر هر گوشی یا کامپیوتر باز می‌شود. مهمان‌ها فقط با لینک و رمز اکیپ وارد می‌شوند و نصب لازم نیست.',
  },
  {
    question: 'مهمان‌ها برای ورود به اکیپ باید ثبت‌نام کنند؟',
    answer:
      'مهمان‌ها با لینک و رمز اکیپ وارد می‌شوند. برای استفاده از همه‌ی امکانات حساب شخصی، مثل کیف پول و دوستان، ثبت‌نام لازم است.',
  },
  {
    question: 'ثبت‌نام و ورود چطور انجام می‌شود؟',
    answer:
      'با ایمیل و رمز عبور، با کد تأیید یکبارمصرف یا با حساب گوگل می‌توانید ثبت‌نام کنید و وارد شوید.',
  },
  {
    question: 'دوراتو رایگان است؟',
    answer:
      'بله. ابزارهای اصلی (دنگ، چک‌لیست، نظرسنجی) همیشه رایگان‌اند. هر وقت اکیپ‌تان امکانات بیشتری خواست، می‌توانید پرمیومش کنید.',
  },
  {
    question: 'بعد از تسویه چه اتفاقی برای اکیپ می‌افتد؟',
    answer:
      'اکیپ بسته می‌شود و به‌عنوان آرشیو می‌ماند؛ هزینه‌ها، چک‌لیست‌ها و عکس‌ها هر وقت خواستید در دسترس‌اند.',
  },
  {
    question: 'ربات تلگرام چه کاری انجام می‌دهد؟',
    answer:
      'حسابتان را به ربات وصل می‌کنید تا اعلان‌ها را در تلگرام بگیرید. در اکیپ عادی فقط اعلان‌های دنگ و در پرمیوم اعلان‌های دنگ و سامانه ارسال می‌شود.',
    link: { label: telegramBot.handle, href: telegramBot.url },
  },
];

export interface FooterLink {
  label: string;
  // Links with neither a section id nor an href are placeholders until real pages exist.
  sectionId?: SectionId;
  href?: string;
}

export const footerGroups: readonly {
  title: string;
  links: readonly FooterLink[];
}[] = [
  {
    title: 'محصول',
    links: navLinks.map(({ label, id }) => ({ label, sectionId: id })),
  },
  {
    title: 'بیشتر',
    links: [
      { label: 'ربات تلگرام', href: telegramBot.url },
      { label: 'شرایط استفاده' },
      { label: 'حریم خصوصی' },
    ],
  },
];
