import { isRouteErrorResponse, useRouteError } from 'react-router';
import {
  ErrorPage,
  type ErrorPageVariant,
} from '@/components/custom/error-page';

function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.name === 'ChunkLoadError' ||
    /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
      error.message,
    )
  );
}

function isNetworkError(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true;
  if (!(error instanceof Error)) return false;
  return /NetworkError|Failed to fetch|ERR_INTERNET_DISCONNECTED|ERR_NETWORK/i.test(
    error.message,
  );
}

function resolveRouteErrorVariant(error: unknown): {
  variant: ErrorPageVariant;
  title?: string;
  description?: string;
} {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) return { variant: '404' };
    if (error.status === 403) return { variant: '403' };
    if (error.status === 503) return { variant: '503' };
    return { variant: '500' };
  }

  if (isChunkLoadError(error)) {
    return {
      variant: '503',
      title: 'نسخه جدیدی منتشر شده است',
      description: 'برای دریافت آخرین تغییرات، صفحه را تازه‌سازی کنید.',
    };
  }

  if (isNetworkError(error)) {
    return { variant: 'network' };
  }

  return { variant: '500' };
}

export function RouteError() {
  const error = useRouteError();
  const { variant, title, description } = resolveRouteErrorVariant(error);

  return (
    <ErrorPage
      variant={variant}
      title={title}
      description={description}
      fullScreen
    />
  );
}
