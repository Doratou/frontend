import {
  Archive,
  BookHeart,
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
import checklistPreview from '@/assets/landing/screens/check.webp';
import friendsPreview from '@/assets/landing/screens/friends.webp';
import type { FeatureCard, ShowcaseBlock } from './types';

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
    text: 'بعد از تسویه، اکیپ آرشیو می‌شود و گروه‌های مرده در چت‌هایتان نمی‌ماند.',
  },
];

export const showcaseBlocks: readonly ShowcaseBlock[] = [
  {
    id: 'personal',
    tabLabel: 'بخش شخصی',
    title: 'بخش شخصی؛ مرکز فرمان تو',
    subtitle:
      'از اینجا اکیپ‌ها، دوستان و کیف پولت را مدیریت می‌کنی؛ قبل و بعد از هر برنامه.',
    image: friendsPreview,
    imageAlt: 'نمایش دوستان، درخواست‌ها و کیف پول دوراتو',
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
    tabLabel: 'داخل اکیپ',
    title: 'داخل اکیپ؛ همه‌ی ابزارها کنار هم',
    subtitle:
      'هر برنامه یک اکیپ است و هر چه لازم دارد یک‌جا دارد، از دنگ تا عکس‌ها.',
    image: checklistPreview,
    imageAlt: 'نمایش چک‌لیست، قرعه‌کشی و هزینه‌های اکیپ',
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
