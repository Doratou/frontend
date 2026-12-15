import { isRouteErrorResponse, useRouteError } from 'react-router';
import { Button } from '@/components/ui/button';

function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.name === 'ChunkLoadError' ||
    /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
      error.message,
    )
  );
}

export function RouteError() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const chunkError = isChunkLoadError(error);

  return (
    <main className="grid min-h-svh place-content-center gap-5 px-6 text-center">
      <h1 className="text-2xl font-bold">
        {notFound
          ? 'این صفحه پیدا نشد'
          : chunkError
            ? 'نسخه جدیدی منتشر شده است'
            : 'مشکلی در بارگذاری صفحه پیش آمد'}
      </h1>
      <p className="text-muted-foreground">
        {chunkError
          ? 'برای دریافت آخرین تغییرات، صفحه را تازه‌سازی کنید.'
          : 'کمی بعد دوباره تلاش کنید.'}
      </p>
      <div className="flex items-center justify-center gap-3">
        {chunkError ? (
          <Button type="button" onClick={() => window.location.reload()}>
            تازه‌سازی صفحه
          </Button>
        ) : (
          <Button asChild>
            <a href="/">بازگشت به خانه</a>
          </Button>
        )}
      </div>
    </main>
  );
}
