import { createBrowserRouter, type RouteObject } from 'react-router';
import { routes } from './routes';

const DEFAULT_DOCUMENT_TITLE = 'دوراتو | مدیریت اکیپ، دنگ و برنامه‌های دوستانه';
const DEFAULT_DOCUMENT_DESCRIPTION =
  'دوراتو؛ وب‌اپ رایگان برای مدیریت اکیپ، محاسبه و تسویه دنگ، نظرسنجی، چک‌لیست و برنامه‌های دوستانه بدون نیاز به نصب.';

function getHandleField(
  handle: unknown,
  field: 'title' | 'description',
): string | null {
  if (typeof handle === 'object' && handle !== null && field in handle) {
    const value = (handle as Record<string, unknown>)[field];
    if (typeof value === 'string') return value;
  }
  return null;
}

export const router = createBrowserRouter(routes);

const SITE_ORIGIN = 'https://dorato.fpna.ir';
const INDEXABLE_PATHS = new Set([
  '/',
  '/login',
  '/signup',
  '/privacy',
  '/terms',
]);

function syncRouteSeoMeta(
  matches: ReadonlyArray<{ route: RouteObject }>,
  pathname: string,
): void {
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
  const descriptionMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="description"]',
  );
  if (descriptionMeta) {
    let description: string | null = null;
    for (let i = matches.length - 1; i >= 0; i--) {
      description = getHandleField(matches[i]?.route.handle, 'description');
      if (description) break;
    }
    descriptionMeta.content = description ?? DEFAULT_DOCUMENT_DESCRIPTION;
  }
}

function syncRouteDocumentTitle(
  matches: ReadonlyArray<{ route: RouteObject }>,
  pathname: string,
): void {
  if (typeof document === 'undefined') return;
  syncRouteSeoMeta(matches, pathname);
  for (let i = matches.length - 1; i >= 0; i--) {
    const handle: unknown = matches[i]?.route.handle;
    // Auth routes manage document.title inside AuthScreen via string view handle.
    if (typeof handle === 'string') return;
    const title = getHandleField(handle, 'title');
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
