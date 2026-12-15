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
      { path: '*', lazy: () => import('@/app/pages/not-found') },
    ],
  },
  ...(import.meta.env.DEV
    ? [
        {
          path: '/dev/gallery',
          lazy: () => import('@/app/pages/dev/gallery-preview'),
        },
        {
          path: '/dev/gallery/:albumId',
          lazy: () => import('@/app/pages/dev/gallery-preview'),
        },
      ]
    : []),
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
        lazy: () => import('@/app/pages/home/groups'),
      },
      {
        path: 'memories',
        element: <ComingSoonPage title="خاطرات" />,
      },
      {
        path: 'friends',
        lazy: () => import('@/app/pages/home/friends'),
      },
      {
        path: 'notification',
        lazy: () => import('@/app/pages/notifications'),
      },
      {
        path: 'friends',
        lazy: () => import('@/app/pages/home/friends'),
      },
      {
        path: 'wallet',
        lazy: () => import('@/app/pages/home/wallet'),
      },
      {
        path: 'profile',
        lazy: () => import('@/app/pages/profile'),
      },
      {
        path: '*',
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
        lazy: () => import('@/app/pages/group/dashboard'),
      },
      {
        path: 'coins',
        lazy: () => import('@/app/pages/group/dong'),
      },
      {
        path: 'dong',
        element: <Navigate to="../coins" replace />,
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
        lazy: () => import('@/app/pages/notifications'),
      },
      {
        path: 'lottery',
        lazy: () => import('@/app/pages/group/lottery'),
      },
      {
        path: 'gallery',
        lazy: () => import('@/app/pages/group/gallery'),
      },
      {
        path: 'gallery/:albumId',
        lazy: () => import('@/app/pages/group/gallery'),
      },
      {
        path: 'assistant',
        lazy: () => import('@/app/pages/group/assistant'),
      },
      {
        path: 'premium',
        lazy: () => import('@/app/pages/group/premium'),
      },
      {
        path: '*',
        lazy: () => import('@/app/pages/not-found'),
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
