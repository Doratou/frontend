import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router';
import onboardingContent from './onboarding-content.json';
import doratoMark from '@/assets/auth/dorato-mark.png';
import groupArt from '@/assets/onboarding/onboarding-group.webp';
import expensesArt from '@/assets/onboarding/onboarding-expenses.webp';
import pollArt from '@/assets/onboarding/onboarding-poll.webp';
import checklistArt from '@/assets/onboarding/onboarding-checklist.webp';
import galleryArt from '@/assets/onboarding/onboarding-gallery.webp';
import { Button } from '@/components/ui/button';
import { getPostSignInPath } from '@/features/auth/lib/sign-in-destination';
import offlineSettings from '@/lib/offline-settings.json';
import { useAuthStore } from '@/stores/auth-store';

const SEEN_KEY = offlineSettings.onboardingSeenKey;
const LOGIN_PATH = '/login';
const stepNumber = new Intl.NumberFormat('fa-IR');

interface OnboardingStep {
  title: string;
  description: string;
  image: string;
  alt?: string;
}

const steps: readonly [OnboardingStep, ...OnboardingStep[]] = [
  { ...onboardingContent.group, image: groupArt },
  { ...onboardingContent.expenses, image: expensesArt },
  {
    ...onboardingContent.poll,
    image: pollArt,
    alt: 'نمونهٔ نظرسنجی «جمعه کجا بریم؟» با گزینه‌های پارک، کافه و سینما. کافه انتخاب شده است.',
  },
  { ...onboardingContent.checklist, image: checklistArt },
  { ...onboardingContent.gallery, image: galleryArt },
];

function subscribeToStorage(onChange: () => void) {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

function hasSeenOnboarding() {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markOnboardingSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    // The current visit can continue when storage is unavailable.
  }
}

function DoratoMark({ size }: { size: number }) {
  return (
    <img
      src={doratoMark}
      width={size}
      height={size}
      alt=""
      className="aspect-square shrink-0 object-contain"
    />
  );
}

function Onboarding() {
  const [index, setIndex] = useState(0);
  const cacheRequested = useRef(false);
  const navigate = useNavigate();
  const current = steps[index] ?? steps[0];
  const isLast = index === steps.length - 1;
  const progress = `مرحلهٔ ${stepNumber.format(index + 1)} از ${stepNumber.format(steps.length)}`;

  function finish() {
    markOnboardingSeen();
    void navigate(LOGIN_PATH, { replace: true });
  }

  function warmArtwork() {
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (
      cacheRequested.current ||
      connection?.saveData ||
      !('serviceWorker' in navigator)
    ) {
      return;
    }
    cacheRequested.current = true;
    void navigator.serviceWorker.ready
      .then((registration) =>
        registration.active?.postMessage('WARM_ONBOARDING_IMAGES'),
      )
      .catch(() => {});
  }

  return (
    <main
      dir="rtl"
      className="text-primary-90 flex min-h-dvh bg-[#fffcf8] px-[max(1.25rem,env(safe-area-inset-left),env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto flex w-full max-w-md flex-col">
        <header className="flex items-center justify-between gap-3 py-2">
          <div className="flex items-center gap-2 text-lg font-extrabold text-primary-70">
            <DoratoMark size={32} />
            <span>دوراتو</span>
          </div>
          <Button variant="ghost" size="lg" onClick={finish}>
            رد کردن
          </Button>
        </header>

        <div className="flex flex-1 flex-col justify-center pt-4 pb-[clamp(1.5rem,7svh,3.5rem)]">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#f8f2e9]">
            <img
              key={current.image}
              src={current.image}
              width={960}
              height={720}
              alt={current.alt ?? ''}
              className="size-full object-contain"
              fetchPriority={index === 0 ? 'high' : 'auto'}
              onLoad={warmArtwork}
            />
          </div>
          <section
            aria-live="polite"
            aria-atomic="true"
            className="grid gap-2 pt-5"
          >
            <h1 className="text-2xl leading-snug font-extrabold text-balance">
              {current.title}
            </h1>
            <p className="max-w-[35ch] text-sm leading-7 text-primary-80">
              {current.description}
            </p>
          </section>
        </div>

        <footer className="pt-2 pb-2">
          <div
            role="progressbar"
            aria-label="پیشرفت معرفی دوراتو"
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={index + 1}
            aria-valuetext={progress}
            className="mb-4 flex gap-2"
          >
            {steps.map(({ title }, stepIndex) => (
              <span
                key={title}
                aria-hidden="true"
                className={`h-1 flex-1 rounded-full ${stepIndex === index ? 'bg-primary-60' : 'bg-primary-20/45'}`}
              />
            ))}
          </div>
          <div className="flex items-center justify-between gap-3">
            <Button
              size="lg"
              radius="full"
              className="h-11 min-w-25 gap-2 px-4"
              startIcon={<ArrowRight className="size-4" aria-hidden="true" />}
              onClick={isLast ? finish : () => setIndex(index + 1)}
            >
              {isLast ? 'ورود به دوراتو' : 'بعدی'}
            </Button>
            {index > 0 && (
              <Button
                variant="ghost"
                size="lg"
                radius="full"
                className="h-11 gap-2 px-3 text-[#61586f]"
                endIcon={<ArrowLeft className="size-4" aria-hidden="true" />}
                onClick={() => setIndex(index - 1)}
              >
                قبلی
              </Button>
            )}
          </div>
        </footer>
      </div>
    </main>
  );
}

export function AppStartPage() {
  const seen = useSyncExternalStore(
    subscribeToStorage,
    hasSeenOnboarding,
    () => null,
  );
  const signedIn = useAuthStore((state) => state.status === 'authenticated');
  const role = useAuthStore((state) => state.systemRole);

  useEffect(() => {
    if (signedIn && seen === false) markOnboardingSeen();
  }, [seen, signedIn]);

  if (seen === null) {
    return (
      <main
        role="status"
        className="grid min-h-dvh place-content-center justify-items-center gap-3 bg-[#fffcf8] text-xl font-extrabold text-primary-70"
      >
        <DoratoMark size={64} />
        <span>دوراتو</span>
        <span className="sr-only">در حال باز کردن برنامه</span>
      </main>
    );
  }

  if (signedIn) return <Navigate to={getPostSignInPath(role)} replace />;
  if (seen) return <Navigate to={LOGIN_PATH} replace />;
  return <Onboarding />;
}
