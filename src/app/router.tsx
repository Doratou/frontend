import { preload } from 'react-dom';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import desktopAuthBackground from '@/assets/auth/desktop-background.webp';
import mobileAuthBackground from '@/assets/auth/mobile-background.webp';
import heroPhoneImage from '@/assets/landing/phone-polls.webp';
import { ComingSoonPage } from '@/app/pages/coming-soon';
import { PublicLayout } from '@/app/layouts/public-layout';
import { RouteError } from '@/app/pages/route-error';
import { PageLoading } from '@/components/custom/page-loading';
import { authViews } from '@/features/auth/config';

export const routes: RouteObject[] = [
  ...(import.meta.env.DEV
    ? [
        {
          path: '/dev',
          ErrorBoundary: RouteError,
          HydrateFallback: PageLoading,
          lazy: () => import('@/app/pages/dev/dong-preview'),
        },
      ]
    : []),
  {
    path: '/',
    handle: { title: 'دوراتو | مدیریت اکیپ، دنگ و برنامه‌های دوستانه' },
    lazy: () => {
      preload(heroPhoneImage, { as: 'image', fetchPriority: 'high' });
      return import('@/app/pages/landing');
    },
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
  },
  {
    // Pathless layout keeps the dev preview and the 404 page inside PublicLayout.
    Component: PublicLayout,
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    children: [
      ...(import.meta.env.DEV
        ? [
            {
              path: '/dev/components',
              lazy: () => import('@/app/pages/dev/component-preview'),
            },
          ]
        : []),
      {
        path: '*',
        handle: { title: 'صفحه پیدا نشد | دوراتو' },
        lazy: () => import('@/app/pages/not-found'),
      },
    ],
  },
  {
    path: '/auth/callback',
    lazy: () => import('@/features/auth/components/auth-callback'),
  },
  {
    path: '/auth/google/callback',
    lazy: () => import('@/features/auth/components/auth-callback'),
  },
  {
    lazy: () => {
      preload(
        window.matchMedia('(min-width: 64rem)').matches
          ? desktopAuthBackground
          : mobileAuthBackground,
        { as: 'image', fetchPriority: 'high' },
      );
      return import('@/features/auth/components/auth-layout');
    },
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    children: authViews.map(({ path, view }) => ({
      path,
      handle: view,
      lazy: () => import('@/features/auth/components/auth-screen'),
    })),
  },
  {
    path: '/home',
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    lazy: () =>
      import('./layouts/AppLayout').then((m) => ({
        Component: m.AppLayout,
      })),
    children: [
      {
        index: true,
        element: <Navigate to="groups" replace />,
      },
      {
        path: 'groups',
        handle: { title: 'اکیپ‌ها | دوراتو' },
        lazy: () => import('@/app/pages/home/groups'),
      },
      {
        path: 'memories',
        handle: { title: 'خاطرات | دوراتو' },
        element: <ComingSoonPage title="خاطرات" />,
      },
      {
        path: 'friends',
        handle: { title: 'دوستان | دوراتو' },
        lazy: () => import('@/app/pages/home/friends'),
      },
      {
        path: 'notification',
        handle: { title: 'اعلان‌ها | دوراتو' },
        lazy: () => import('@/app/pages/notifications'),
      },
      {
        path: 'wallet',
        handle: { title: 'کیف پول | دوراتو' },
        lazy: () => import('@/app/pages/home/wallet'),
      },
      {
        path: 'profile',
        handle: { title: 'پروفایل | دوراتو' },
        lazy: () => import('@/app/pages/profile'),
      },
      {
        path: '*',
        handle: { title: 'صفحه پیدا نشد | دوراتو' },
        lazy: () => import('@/app/pages/not-found'),
      },
    ],
  },
  {
    path: '/group/:groupId',
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    lazy: () =>
      import('./layouts/GroupLayout').then((m) => ({
        Component: m.default,
      })),
    children: [
      {
        index: true,
        handle: { title: 'داشبورد اکیپ | دوراتو' },
        lazy: () => import('@/app/pages/group/dashboard'),
      },
      {
        path: 'coins',
        handle: { title: 'دنگ و حساب‌ها | دوراتو' },
        lazy: () => import('@/app/pages/group/dong'),
      },
      {
        path: 'dong',
        element: <Navigate to="../coins" replace />,
      },
      {
        path: 'poll',
        handle: { title: 'نظرسنجی | دوراتو' },
        lazy: () => import('@/app/pages/poll'),
      },
      {
        path: 'checklist',
        handle: { title: 'چک‌لیست | دوراتو' },
        lazy: () => import('@/app/pages/checklist'),
      },
      {
        path: 'notification',
        handle: { title: 'اعلان‌ها | دوراتو' },
        lazy: () => import('@/app/pages/notifications'),
      },
      {
        path: 'lottery',
        handle: { title: 'قرعه‌کشی | دوراتو' },
        lazy: () => import('@/app/pages/group/lottery'),
      },
      {
        path: 'gallery',
        handle: { title: 'گالری اکیپ | دوراتو' },
        lazy: () => import('@/app/pages/group/gallery'),
      },
      {
        path: 'gallery/:albumId',
        handle: { title: 'آلبوم گالری | دوراتو' },
        lazy: () => import('@/app/pages/group/gallery'),
      },
      {
        path: 'assistant',
        handle: { title: 'دستیار هوشمند | دوراتو' },
        lazy: () => import('@/app/pages/group/assistant'),
      },
      {
        path: 'settings',
        handle: { title: 'تنظیمات اکیپ | دوراتو' },
        lazy: () => import('@/app/pages/group/settings'),
      },
      {
        path: 'premium',
        handle: { title: 'اشتراک ویژه | دوراتو' },
        lazy: () => import('@/app/pages/group/premium'),
      },
      {
        path: '*',
        handle: { title: 'صفحه پیدا نشد | دوراتو' },
        lazy: () => import('@/app/pages/not-found'),
      },
    ],
  },
];

const DEFAULT_DOCUMENT_TITLE = 'دوراتو | مدیریت اکیپ، دنگ و برنامه‌های دوستانه';

function getHandleTitle(handle: unknown): string | null {
  if (
    typeof handle === 'object' &&
    handle !== null &&
    'title' in handle &&
    typeof (handle as { title?: unknown }).title === 'string'
  ) {
    return (handle as { title: string }).title;
  }
  return null;
}

export const router = createBrowserRouter(routes);

const SITE_ORIGIN = 'https://dorato.fpna.ir';
const INDEXABLE_PATHS = new Set(['/', '/login', '/signup']);

function syncRouteSeoMeta(pathname: string): void {
  if (typeof document === 'undefined') return;
  const isIndexable = INDEXABLE_PATHS.has(pathname);
  const robotsMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="robots"]',
  );
  if (robotsMeta) {
    robotsMeta.content = isIndexable
      ? 'index, follow, max-image-preview:large, max-snippet:-1'
      : 'noindex, nofollow';
  }
  const canonicalLink = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (canonicalLink && isIndexable) {
    canonicalLink.href = `${SITE_ORIGIN}${pathname}`;
  }
}

function syncRouteDocumentTitle(
  matches: ReadonlyArray<{ route: RouteObject }>,
  pathname: string,
): void {
  if (typeof document === 'undefined') return;
  syncRouteSeoMeta(pathname);
  for (let i = matches.length - 1; i >= 0; i--) {
    const handle: unknown = matches[i]?.route.handle;
    // Auth routes manage document.title inside AuthScreen via string view handle.
    if (typeof handle === 'string') return;
    const title = getHandleTitle(handle);
    if (title) {
      document.title = title;
      return;
    }
  }
  document.title = DEFAULT_DOCUMENT_TITLE;
}

syncRouteDocumentTitle(router.state.matches, router.state.location.pathname);
router.subscribe((state) => {
  syncRouteDocumentTitle(state.matches, state.location.pathname);
});
