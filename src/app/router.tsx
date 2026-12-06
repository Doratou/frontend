import { preload } from 'react-dom';
import { createBrowserRouter, type RouteObject } from 'react-router';
import desktopAuthBackground from '@/assets/auth/desktop-background.webp';
import mobileAuthBackground from '@/assets/auth/mobile-background.webp';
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
    lazy: () => import('@/app/pages/landing'),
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
      { path: '*', lazy: () => import('@/app/pages/not-found') },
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
        Component: m.DashboardLayout,
      })),
    children: [
      {
        path: 'groups',
        lazy: () => import('@/app/pages/home/groups'),
      },
      {
        path: 'notification',
        lazy: () => import('@/app/pages/notifications'),
      },
      {
        path: 'wallet',
        element: <p>کیف پول</p>,
      },
      {
        path: 'profile',
        lazy: () => import('@/app/pages/profile'),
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
        lazy: () => import('@/app/pages/group/dashboard'),
      },
      {
        path: 'coins',
        lazy: () => import('@/app/pages/group/dong'),
      },
      {
        path: 'dong',
        lazy: () => import('@/app/pages/group/dong'),
      },
      {
        path: 'poll',
        lazy: () => import('@/app/pages/poll'),
      },
      {
        path: 'checklist',
        lazy: () => import('@/app/pages/checklist'),
      },
      {
        path: 'notification',
        element: <p>اعلانات</p>,
      },
      {
        path: 'lottery',
        lazy: () => import('@/app/pages/group/lottery'),
      },
      {
        path: 'assistant',
        lazy: () => import('@/app/pages/group/assistant'),
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
