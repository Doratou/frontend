import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

const BYTES_PER_MIB = 1024 * 1024;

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
  const remainingLabel =
    remaining === undefined
      ? undefined
      : `${formatNumber(remaining / BYTES_PER_MIB)} مگابایت آزاد`;
  const percent =
    limitBytes && remaining !== undefined ? (remaining / limitBytes) * 100 : 0;

  return (
    <div className="flex flex-col items-start gap-1">
      <p className="flex flex-wrap items-baseline gap-x-1 text-[11.5px] font-medium text-neutral-60 tabular-nums">
        <span>
          {remainingLabel ??
            (isPending ? 'در حال دریافت حجم…' : 'حجم باقی‌مانده نامشخص')}
        </span>
        <span aria-hidden="true">·</span>
        <span className="whitespace-nowrap">{age}</span>
      </p>
      {remainingLabel !== undefined && (
        <div
          role="meter"
          aria-label="حجم باقی‌مانده"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          aria-valuetext={remainingLabel}
          className="h-1.5 w-full max-w-32 overflow-hidden rounded-full bg-primary-20/80"
        >
          <div
            className={cn(
              'h-full rounded-full',
              percent > 50
                ? 'bg-secondary-60'
                : percent > 20
                  ? 'bg-warning-60'
                  : 'bg-danger-50',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
    </div>
  );
}
