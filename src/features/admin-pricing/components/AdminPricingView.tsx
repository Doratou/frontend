import { ErrorState } from '@/components/custom/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { usePricingSettings } from '../hooks/use-admin-pricing';
import { AllowancesSection } from './AllowancesSection';
import { BaseRateSection } from './BaseRateSection';
import { PackagesSection } from './PackagesSection';
import { PremiumSection } from './PremiumSection';

export function AdminPricingView() {
  const { data, error, isPending, isFetching, refetch } = usePricingSettings();

  if (isPending) {
    return (
      <div
        role="status"
        aria-label="در حال دریافت تنظیمات قیمت‌گذاری"
        className="flex flex-col gap-3"
      >
        <Skeleton className="h-48 rounded-3xl" />
        <Skeleton className="h-80 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  }

  // A failed background refetch keeps showing the last data and open drafts.
  if (!data) {
    return (
      <ErrorState
        error={error}
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 pb-4">
      <BaseRateSection settings={data} />
      <PackagesSection settings={data} />
      <PremiumSection settings={data} />
      <AllowancesSection settings={data} />
    </div>
  );
}
