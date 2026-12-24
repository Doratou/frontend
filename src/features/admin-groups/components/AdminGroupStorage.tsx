import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

const BYTES_PER_MIB = 1024 * 1024;
const formatStorage = new Intl.NumberFormat('fa-IR', {
  maximumFractionDigits: 1,
});

interface AdminGroupStorageProps {
  activeDays: number;
  limitBytes?: number;
  usedBytes?: number;
  isPending: boolean;
}

export function AdminGroupStorage({
  activeDays,
  limitBytes,
  usedBytes,
  isPending,
}: AdminGroupStorageProps) {
  const age = `${formatNumber(Math.round(activeDays))} روز`;
  const remaining =
    limitBytes === undefined || usedBytes === undefined
      ? undefined
      : Math.max(0, limitBytes - usedBytes);
  const remainingMiB =
    remaining === undefined ? undefined : remaining / BYTES_PER_MIB;
  const remainingValue =
    remainingMiB === undefined
      ? undefined
      : remainingMiB > 0 && remainingMiB < 0.1
        ? `کمتر از ${formatStorage.format(0.1)}`
        : formatStorage.format(remainingMiB);
  const percent =
    limitBytes && remaining !== undefined ? (remaining / limitBytes) * 100 : 0;

  return (
    <div className="flex w-fit max-w-full flex-col gap-1 text-xs text-neutral-60 tabular-nums">
      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
        {remainingValue === undefined ? (
          <span className="whitespace-nowrap">
            {isPending ? 'در حال دریافت حجم…' : 'حجم نامشخص'}
          </span>
        ) : (
          <span className="whitespace-nowrap">
            <span className="font-bold text-primary-80">{remainingValue}</span>{' '}
            مگابایت<span className="md:sr-only"> آزاد</span>
          </span>
        )}
        <span className="text-[11px] whitespace-nowrap">
          <span aria-hidden="true" className="me-1">
            ·
          </span>
          <span className="sr-only">عمر اکیپ </span>
          {age}
        </span>
      </div>
      {remainingValue !== undefined && (
        <span
          role="meter"
          aria-label="حجم باقی‌مانده"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          aria-valuetext={`${remainingValue} مگابایت آزاد`}
          className="h-1 w-full max-w-32 overflow-hidden rounded-full bg-primary-20/80"
        >
          <span
            className={cn(
              'block h-full rounded-full',
              percent > 50
                ? 'bg-secondary-60'
                : percent > 20
                  ? 'bg-warning-60'
                  : 'bg-danger-50',
            )}
            style={{ width: `${percent}%` }}
          />
        </span>
      )}
    </div>
  );
}
