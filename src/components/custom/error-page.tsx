import { useId, type ReactNode } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CircleAlert,
  Compass,
  Construction,
  HardHat,
  Home,
  Hourglass,
  KeyRound,
  Link2Off,
  LockKeyhole,
  Mail,
  MapPin,
  RadioTower,
  RefreshCw,
  Settings,
  Signpost,
  Smartphone,
  UsersRound,
  WifiOff,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import doratoMark from '@/assets/auth/dorato-mark.png';
import error403Img from '@/assets/errors/403.webp';
import error404Img from '@/assets/errors/404.webp';
import error500Img from '@/assets/errors/500.webp';
import error503Img from '@/assets/errors/503.webp';
import errorInviteExpiredImg from '@/assets/errors/invite-expired.webp';
import errorNetworkImg from '@/assets/errors/network.webp';
import code403 from '@/assets/errors/code-403.webp';
import code404 from '@/assets/errors/code-404.webp';
import code500 from '@/assets/errors/code-500.webp';
import code503 from '@/assets/errors/code-503.webp';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import './error-page.css';

export type ErrorPageVariant =
  '404' | '403' | '500' | 'network' | '503' | 'invite-expired';

type SecondaryActionKind = 'back' | 'home';
type PrimaryActionKind = 'home' | 'retry';

interface ErrorPageConfig {
  image: string;
  imageWidth: number;
  imageHeight: number;
  badge: string;
  codeArt?: { src: string; height: number };
  statusIcon?: LucideIcon;
  pattern: readonly LucideIcon[];
  title: string;
  description: string;
  primaryLabel: string;
  primaryKind: PrimaryActionKind;
  defaultHomeHref: string;
  secondaryLabel?: string;
  secondaryKind?: SecondaryActionKind;
}

const ERROR_PAGE_CONFIG: Record<ErrorPageVariant, ErrorPageConfig> = {
  '404': {
    image: error404Img,
    imageWidth: 800,
    imageHeight: 800,
    badge: 'خطای ۴۰۴',
    codeArt: { src: code404, height: 307 },
    pattern: [MapPin, Compass, CalendarDays, Signpost],
    title: 'مسیر این دورهمی پیدا نشد',
    description:
      'این آدرس روی نقشهٔ دوراتو نیست. از خانه می‌توانید دوباره به اکیپ‌ها و برنامه‌هایتان برسید.',
    primaryLabel: 'بازگشت به خانه',
    primaryKind: 'home',
    defaultHomeHref: '/',
    secondaryLabel: 'صفحهٔ قبل',
    secondaryKind: 'back',
  },
  '403': {
    image: error403Img,
    imageWidth: 800,
    imageHeight: 600,
    badge: 'خطای ۴۰۳',
    codeArt: { src: code403, height: 296 },
    pattern: [LockKeyhole, UsersRound, KeyRound, MapPin],
    title: 'این بخش برای اعضای اکیپ است',
    description:
      'اگر قرار است در این برنامه همراهشان باشید، از مدیر اکیپ بخواهید دسترسی شما را بررسی کند.',
    primaryLabel: 'بازگشت به اکیپ‌ها',
    primaryKind: 'home',
    defaultHomeHref: '/home/groups',
    secondaryLabel: 'صفحهٔ قبل',
    secondaryKind: 'back',
  },
  '500': {
    image: error500Img,
    imageWidth: 800,
    imageHeight: 800,
    badge: 'خطای ۵۰۰',
    codeArt: { src: code500, height: 287 },
    pattern: [Wrench, Settings, CircleAlert, Compass],
    title: 'دوراتو به یک دست‌انداز خورد',
    description:
      'مشکلی در دوراتو پیش آمد و این صفحه باز نشد. کمی بعد دوباره تلاش کنید.',
    primaryLabel: 'تلاش دوباره',
    primaryKind: 'retry',
    defaultHomeHref: '/',
    secondaryLabel: 'خانه',
    secondaryKind: 'home',
  },
  network: {
    image: errorNetworkImg,
    imageWidth: 800,
    imageHeight: 800,
    badge: 'خطای شبکه',
    statusIcon: WifiOff,
    pattern: [WifiOff, RadioTower, Smartphone, MapPin],
    title: 'ارتباط با دوراتو قطع شد',
    description:
      'اینترنت را بررسی کنید. وقتی دوباره وصل شدید، همین صفحه را بارگذاری کنید.',
    primaryLabel: 'تلاش دوباره',
    primaryKind: 'retry',
    defaultHomeHref: '/',
    secondaryLabel: 'صفحهٔ قبل',
    secondaryKind: 'back',
  },
  '503': {
    image: error503Img,
    imageWidth: 800,
    imageHeight: 800,
    badge: 'خطای ۵۰۳',
    codeArt: { src: code503, height: 279 },
    pattern: [HardHat, Construction, CalendarDays, Wrench],
    title: 'دوراتو موقتاً از دسترس خارج است',
    description: 'این صفحه فعلاً باز نمی‌شود. چند دقیقهٔ دیگر دوباره سر بزنید.',
    primaryLabel: 'بارگذاری دوباره',
    primaryKind: 'retry',
    defaultHomeHref: '/',
    secondaryLabel: 'خانه',
    secondaryKind: 'home',
  },
  'invite-expired': {
    image: errorInviteExpiredImg,
    imageWidth: 800,
    imageHeight: 800,
    badge: 'دعوت منقضی',
    statusIcon: Link2Off,
    pattern: [Mail, Link2Off, Hourglass, CalendarDays],
    title: 'مهلت این دعوت تمام شده',
    description:
      'از کسی که شما را دعوت کرده بخواهید لینک تازه‌ای بفرستد تا بتوانید به اکیپ بپیوندید.',
    primaryLabel: 'بازگشت به خانه',
    primaryKind: 'home',
    defaultHomeHref: '/',
  },
};

export interface ErrorPageProps {
  variant: ErrorPageVariant;
  badge?: string;
  title?: string;
  description?: string;
  referenceCode?: string;
  homeHref?: string;
  onRetry?: () => void;
  onBack?: () => void;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  fullScreen?: boolean;
  className?: string;
}

function handleDefaultBack(fallbackHref: string) {
  if (typeof window !== 'undefined' && window.history.length > 1) {
    window.history.back();
    return;
  }
  window.location.assign(fallbackHref);
}

export function ErrorPage({
  variant,
  badge,
  title,
  description,
  referenceCode,
  homeHref,
  onRetry,
  onBack,
  primaryAction,
  secondaryAction,
  fullScreen = false,
  className,
}: ErrorPageProps) {
  const config = ERROR_PAGE_CONFIG[variant];
  const resolvedHomeHref = homeHref ?? config.defaultHomeHref;
  const resolvedTitle = title ?? config.title;
  const resolvedDescription = description ?? config.description;
  const resolvedBadge = badge ?? config.badge;
  const titleId = useId();
  const StatusIcon = config.statusIcon;

  const defaultPrimary =
    config.primaryKind === 'retry' ? (
      <Button
        size="lg"
        radius="lg"
        startIcon={<RefreshCw aria-hidden="true" />}
        onClick={onRetry ?? (() => window.location.reload())}
      >
        {config.primaryLabel}
      </Button>
    ) : (
      <Button
        asChild
        size="lg"
        radius="lg"
        startIcon={<Compass aria-hidden="true" />}
      >
        <a href={resolvedHomeHref}>{config.primaryLabel}</a>
      </Button>
    );

  const defaultSecondary =
    config.secondaryKind === 'back' && config.secondaryLabel ? (
      <Button
        variant="outline"
        size="lg"
        radius="lg"
        endIcon={<ArrowLeft aria-hidden="true" />}
        onClick={onBack ?? (() => handleDefaultBack(resolvedHomeHref))}
      >
        {config.secondaryLabel}
      </Button>
    ) : config.secondaryKind === 'home' && config.secondaryLabel ? (
      <Button
        asChild
        variant="outline"
        size="lg"
        radius="lg"
        startIcon={<Home aria-hidden="true" />}
      >
        <a href={resolvedHomeHref}>{config.secondaryLabel}</a>
      </Button>
    ) : null;

  const Content = fullScreen ? 'main' : 'section';
  const resolvedPrimary = primaryAction ?? defaultPrimary;
  const resolvedSecondary =
    secondaryAction === undefined ? defaultSecondary : secondaryAction;

  return (
    <div
      dir="rtl"
      data-error-variant={variant}
      className={cn(
        'error-page relative isolate flex w-full flex-col overflow-hidden',
        fullScreen ? 'min-h-svh' : 'min-h-[60svh] rounded-3xl',
        className,
      )}
    >
      {fullScreen && (
        <header className="mx-auto flex w-full max-w-[90rem] items-center px-5 py-4 sm:px-10 sm:py-6 lg:pe-14">
          <a
            href="/"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-md text-2xl leading-[1.35] font-extrabold text-primary-70 outline-offset-4 sm:text-[1.75rem] sm:font-black"
            aria-label="دوراتو، صفحهٔ اصلی"
          >
            <img
              src={doratoMark}
              alt=""
              width={56}
              height={56}
              className="size-10 sm:size-14"
            />
            دوراتو
          </a>
        </header>
      )}

      <Content
        aria-labelledby={titleId}
        className="mx-auto grid w-full max-w-[82rem] flex-1 items-center gap-2 px-5 pt-4 pb-12 text-center sm:px-10 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-3 md:py-10 md:text-start lg:gap-4 lg:pe-18"
      >
        <div className="relative isolate mx-auto w-full max-w-[25rem] px-8 md:static md:isolation-auto md:mx-0 md:max-w-[36rem] md:justify-self-end md:px-0">
          <div className="error-page-pattern" aria-hidden="true">
            {config.pattern.map((Icon, index) => (
              <Icon key={index} strokeWidth={1.35} />
            ))}
          </div>
          <img
            src={config.image}
            alt=""
            width={config.imageWidth}
            height={config.imageHeight}
            decoding="async"
            draggable={false}
            className="h-auto max-h-[min(31svh,19rem)] w-full object-contain select-none md:max-h-[min(62svh,36rem)]"
          />
        </div>
        <div className="mx-auto w-full max-w-[38rem] md:mx-0">
          {config.codeArt && badge === undefined ? (
            <img
              src={config.codeArt.src}
              alt={resolvedBadge}
              width={640}
              height={config.codeArt.height}
              draggable={false}
              className="mx-auto h-auto w-37 select-none sm:w-43 md:mx-0 lg:w-55"
            />
          ) : (
            <span className="error-page-status inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-bold">
              {StatusIcon && <StatusIcon size={17} aria-hidden="true" />}
              {resolvedBadge}
            </span>
          )}

          <h1
            id={titleId}
            className="mt-4 text-[clamp(1.5rem,3.35vw,3rem)] leading-[1.45] font-extrabold"
          >
            {resolvedTitle}
          </h1>
          <p className="error-page-description mx-auto mt-3 max-w-[35rem] text-[clamp(0.9375rem,1.45vw,1.2rem)] leading-[1.95] md:mx-0">
            {resolvedDescription}
          </p>

          {referenceCode && (
            <p className="error-page-description mt-3 text-caption">
              کد پیگیری:{' '}
              <bdi dir="ltr" className="font-medium">
                {referenceCode}
              </bdi>
            </p>
          )}

          {(resolvedPrimary || resolvedSecondary) && (
            <div className="error-page-actions mt-6 flex flex-wrap items-center justify-center gap-2.5 md:justify-start lg:mt-8">
              {resolvedPrimary}
              {resolvedSecondary}
            </div>
          )}
        </div>
      </Content>
    </div>
  );
}
