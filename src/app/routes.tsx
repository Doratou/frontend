import { Navigate, type RouteObject } from 'react-router';
import desktopAuthBackground from '@/assets/auth/desktop-background.webp';
import mobileAuthBackground from '@/assets/auth/mobile-background.webp';
import { ComingSoonPage } from '@/app/pages/coming-soon';
import { AppStartPage } from '@/app/pages/app-start';
import { ProfileRoute } from '@/app/pages/profile-route';
import { RouteError } from '@/app/pages/route-error';
import { PageLoading } from '@/components/custom/page-loading';
import { authViews } from '@/features/auth/config';
import { SIGN_IN_DESTINATION_PATH } from '@/features/auth/lib/sign-in-destination';
import { legalDocs } from '@/features/landing/data/legal';

export const routes: RouteObject[] = [
  ...(import.meta.env.DEV
    ? [
        {
          path: '/dev',
          ErrorBoundary: RouteError,
          HydrateFallback: PageLoading,
          lazy: () => import('@/app/pages/dev/dong-preview'),
        },
        {
          path: '/dev/errors',
          ErrorBoundary: RouteError,
          HydrateFallback: PageLoading,
          lazy: () => import('@/app/pages/dev/error-pages-preview'),
        },
      ]
    : []),
  {
    path: '/',
    handle: { title: 'دوراتو | مدیریت اکیپ، دنگ و برنامه‌های دوستانه' },
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    lazy: () => import('@/app/pages/landing'),
  },
  {
    path: '/app',
    handle: { title: 'شروع دوراتو' },
    Component: AppStartPage,
    ErrorBoundary: RouteError,
  },
  {
    // Pathless layout keeps legal pages and dev preview inside PublicLayout.
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    lazy: async () => {
      const { PublicLayout } = await import('@/app/layouts/public-layout');
      return { Component: PublicLayout };
    },
    children: [
      {
        path: '/privacy',
        handle: {
          title: legalDocs.privacy.pageTitle,
          description: legalDocs.privacy.description,
        },
        lazy: () => import('@/app/pages/privacy'),
      },
      {
        path: '/terms',
        handle: {
          title: legalDocs.terms.pageTitle,
          description: legalDocs.terms.description,
        },
        lazy: () => import('@/app/pages/terms'),
      },
      ...(import.meta.env.DEV
        ? [
            {
              path: '/dev/components',
              lazy: () => import('@/app/pages/dev/component-preview'),
            },
          ]
        : []),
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
    path: '/join/:token',
    handle: { title: 'ورود به اکیپ | دوراتو' },
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    lazy: () => import('@/app/pages/join'),
  },
  {
    path: '/share',
    handle: { title: 'ارسال تصویر | دوراتو' },
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    lazy: () => import('@/app/pages/share'),
  },
  {
    lazy: async () => {
      const { preload } = await import('react-dom');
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
    children: [
      ...authViews.map(({ path, view }) => ({
        path,
        handle: view,
        lazy: () => import('@/features/auth/components/auth-screen'),
      })),
      {
        path: SIGN_IN_DESTINATION_PATH,
        handle: { title: 'انتخاب مقصد ورود | دوراتو' },
        lazy: () => import('@/features/auth/components/sign-in-destination'),
      },
    ],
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
        handle: { title: 'داشبورد | دوراتو' },
        lazy: () => import('@/app/pages/home/dashboard'),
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
        path: 'notification/settings',
        handle: { title: 'تنظیمات اعلانات | دوراتو' },
        lazy: () => import('@/app/pages/notification-settings'),
      },
      {
        path: 'wallet',
        handle: { title: 'کیف پول | دوراتو' },
        lazy: () => import('@/app/pages/home/wallet'),
      },
      {
        path: 'profile',
        handle: { title: 'پروفایل | دوراتو' },
        Component: ProfileRoute,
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
        path: 'notification/settings',
        handle: { title: 'تنظیمات اعلانات | دوراتو' },
        lazy: () => import('@/app/pages/notification-settings'),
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
  {
    path: '/admin/groups/:groupId/:section?/:resourceId?',
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    handle: { title: 'مشاهده اکیپ (حالت ادمین) | دوراتو' },
    lazy: () => import('@/app/pages/admin/group-entry'),
  },
  {
    path: '/admin',
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    lazy: () =>
      import('./layouts/AdminLayout').then((m) => ({
        Component: m.AdminLayout,
      })),
    children: [
      {
        index: true,
        element: <Navigate to="dashboard" replace />,
      },
      {
        path: 'dashboard',
        handle: { title: 'داشبورد مدیریت | دوراتو' },
        lazy: () => import('@/app/pages/admin/dashboard'),
      },
      {
        path: 'users',
        handle: { title: 'کاربران | دوراتو' },
        lazy: () => import('@/app/pages/admin/users'),
      },
      {
        path: 'groups',
        handle: { title: 'اکیپ‌ها | دوراتو' },
        lazy: () => import('@/app/pages/admin/groups'),
      },
      {
        path: 'stats',
        handle: { title: 'آمار سامانه | دوراتو' },
        lazy: () => import('@/app/pages/admin/stats'),
      },
      {
        path: 'tickets',
        handle: { title: 'تیکت‌ها | دوراتو' },
        element: <ComingSoonPage title="تیکت‌ها" />,
      },
      {
        path: 'tokens',
        handle: { title: 'توکن و قیمت‌ها | دوراتو' },
        lazy: () => import('@/app/pages/admin/tokens'),
      },
      {
        path: 'profile',
        handle: { title: 'پروفایل ادمین | دوراتو' },
        element: <ComingSoonPage title="پروفایل ادمین" />,
      },
      {
        path: '*',
        handle: { title: 'صفحه پیدا نشد | دوراتو' },
        lazy: () => import('@/app/pages/not-found'),
      },
    ],
  },
  {
    path: '*',
    handle: { title: 'صفحه پیدا نشد | دوراتو' },
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    lazy: () =>
      import('@/app/pages/not-found').then((m) => ({
        Component: m.FullScreenNotFound,
      })),
  },
];
