import { ErrorState } from '@/components/custom/error-state';
import { ApiError } from '@/lib/api/error';
import { AdminStatsSkeleton } from './AdminStatsSkeleton';

function getStatsErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return 'برای مشاهده‌ی آمار سامانه باید با حساب ادمین وارد شوید.';
    }
    if (error.status === 403) {
      return 'شما دسترسی لازم (نقش ADMIN) برای مشاهده‌ی این بخش را ندارید.';
    }
    if (error.status === 503) {
      return 'سرویس آمار موقتاً در دسترس نیست. لطفاً چند لحظه بعد دوباره تلاش کنید.';
    }
  }
  return 'دریافت آمار سامانه با خطا مواجه شد. لطفاً دوباره تلاش کنید.';
}

export function StatsQueryFallback({
  query,
}: {
  query: { error: Error | null; isFetching: boolean; refetch: () => void };
}) {
  if (!query.error) return <AdminStatsSkeleton />;

  return (
    <ErrorState
      error={query.error}
      title="خطا در دریافت آمار سامانه"
      description={getStatsErrorMessage(query.error)}
      onRetry={query.refetch}
      isRetrying={query.isFetching}
    />
  );
}
