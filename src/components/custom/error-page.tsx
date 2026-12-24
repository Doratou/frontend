import { useId } from 'react';
import { Link } from 'react-router';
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
import inviteExpiredLabel from '@/assets/errors/label-invite-expired.webp';
import networkLabel from '@/assets/errors/label-network.webp';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import './error-page.css';

export type ErrorPageVariant =
  '404' | '403' | '500' | 'network' | '503' | 'invite-expired';

interface ErrorPageConfig {
  image: string;
  imageHeight?: number;
  label: string;
  labelArt: { src: string; height: number };
  pattern: readonly LucideIcon[];
  title: string;
  description: string;
  homeHref?: string;
  homeLabel?: string;
  retryLabel?: string;
  secondaryAction?: 'back' | 'home';
}

const ERROR_PAGE_CONFIG: Record<ErrorPageVariant, ErrorPageConfig> = {
  '404': {
    image: error404Img,
    label: 'خطای ۴۰۴',
    labelArt: { src: code404, height: 307 },
    pattern: [MapPin, Compass, CalendarDays, Signpost],
    title: 'مسیر این دورهمی پیدا نشد',
    description:
      'این آدرس روی نقشهٔ دوراتو نیست. از خانه می‌توانید دوباره به اکیپ‌ها و برنامه‌هایتان برسید.',
    secondaryAction: 'back',
  },
  '403': {
    image: error403Img,
    imageHeight: 600,
    label: 'خطای ۴۰۳',
    labelArt: { src: code403, height: 296 },
    pattern: [LockKeyhole, UsersRound, KeyRound, MapPin],
    title: 'این بخش برای اعضای اکیپ است',
    description:
      'اگر قرار است در این برنامه همراهشان باشید، از مدیر اکیپ بخواهید دسترسی شما را بررسی کند.',
    homeHref: '/home/groups',
    homeLabel: 'بازگشت به اکیپ‌ها',
    secondaryAction: 'back',
  },
  '500': {
    image: error500Img,
    label: 'خطای ۵۰۰',
    labelArt: { src: code500, height: 287 },
    pattern: [Wrench, Settings, CircleAlert, Compass],
    title: 'دوراتو به یک دست‌انداز خورد',
    description:
      'مشکلی در دوراتو پیش آمد و این صفحه باز نشد. کمی بعد دوباره تلاش کنید.',
    retryLabel: 'تلاش دوباره',
    secondaryAction: 'home',
  },
  network: {
    image: errorNetworkImg,
    label: 'خطای شبکه',
    labelArt: { src: networkLabel, height: 144 },
    pattern: [WifiOff, RadioTower, Smartphone, MapPin],
    title: 'ارتباط با دوراتو قطع شد',
    description:
      'اینترنت را بررسی کنید. وقتی دوباره وصل شدید، همین صفحه را بارگذاری کنید.',
    retryLabel: 'تلاش دوباره',
    secondaryAction: 'back',
  },
  '503': {
    image: error503Img,
    label: 'خطای ۵۰۳',
    labelArt: { src: code503, height: 279 },
    pattern: [HardHat, Construction, CalendarDays, Wrench],
    title: 'دوراتو موقتاً از دسترس خارج است',
    description: 'این صفحه فعلاً باز نمی‌شود. چند دقیقهٔ دیگر دوباره سر بزنید.',
    retryLabel: 'بارگذاری دوباره',
    secondaryAction: 'home',
  },
  'invite-expired': {
    image: errorInviteExpiredImg,
    label: 'دعوت منقضی',
    labelArt: { src: inviteExpiredLabel, height: 144 },
    pattern: [Mail, Link2Off, Hourglass, CalendarDays],
    title: 'مهلت این دعوت تمام شده',
    description:
      'از کسی که شما را دعوت کرده بخواهید لینک تازه‌ای بفرستد تا بتوانید به اکیپ بپیوندید.',
  },
};

interface ErrorPageProps {
  variant: ErrorPageVariant;
  title?: string;
  description?: string;
  clientNavigation?: boolean;
  fullScreen?: boolean;
  className?: string;
}

function goBack(fallbackHref: string) {
  if (window.history.length > 1) {
    window.history.back();
    return;
  }
  window.location.assign(fallbackHref);
}

function reloadPage() {
  window.location.reload();
}

export function ErrorPage({
  variant,
  title,
  description,
  clientNavigation = false,
  fullScreen = false,
  className,
}: ErrorPageProps) {
  const config = ERROR_PAGE_CONFIG[variant];
  const { homeHref = '/', homeLabel = 'بازگشت به خانه' } = config;
  const titleId = useId();
  const isTextLabel = variant === 'network' || variant === 'invite-expired';
  const Content = fullScreen ? 'main' : 'section';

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
            width={800}
            height={config.imageHeight ?? 800}
            decoding="async"
            draggable={false}
            className="h-auto max-h-[min(31svh,19rem)] w-full object-contain select-none md:max-h-[min(62svh,36rem)]"
          />
        </div>
        <div className="mx-auto w-full max-w-[38rem] md:mx-0">
          <img
            src={config.labelArt.src}
            alt={config.label}
            width={640}
            height={config.labelArt.height}
            draggable={false}
            className={cn(
              'mx-auto h-auto max-w-full select-none md:mx-0',
              isTextLabel ? 'w-56 sm:w-64 lg:w-76' : 'w-37 sm:w-43 lg:w-55',
            )}
          />

          <h1
            id={titleId}
            className="mt-4 text-[clamp(1.5rem,3.35vw,3rem)] leading-[1.45] font-extrabold"
          >
            {title ?? config.title}
          </h1>
          <p className="error-page-description mx-auto mt-3 max-w-[35rem] text-[clamp(0.9375rem,1.45vw,1.2rem)] leading-[1.95] md:mx-0">
            {description ?? config.description}
          </p>

          <div className="error-page-actions mt-6 flex flex-wrap items-center justify-center gap-2.5 md:justify-start lg:mt-8">
            {config.retryLabel ? (
              <Button
                size="lg"
                radius="lg"
                startIcon={<RefreshCw aria-hidden="true" />}
                onClick={reloadPage}
              >
                {config.retryLabel}
              </Button>
            ) : (
              <Button
                asChild
                size="lg"
                radius="lg"
                startIcon={<Compass aria-hidden="true" />}
              >
                {clientNavigation ? (
                  <Link to={homeHref}>{homeLabel}</Link>
                ) : (
                  <a href={homeHref}>{homeLabel}</a>
                )}
              </Button>
            )}
            {config.secondaryAction === 'back' ? (
              <Button
                variant="outline"
                size="lg"
                radius="lg"
                endIcon={<ArrowLeft aria-hidden="true" />}
                onClick={() => goBack(homeHref)}
              >
                صفحهٔ قبل
              </Button>
            ) : config.secondaryAction === 'home' ? (
              <Button
                asChild
                variant="outline"
                size="lg"
                radius="lg"
                startIcon={<Home aria-hidden="true" />}
              >
                <a href={homeHref}>خانه</a>
              </Button>
            ) : null}
          </div>
        </div>
      </Content>
    </div>
  );
}
