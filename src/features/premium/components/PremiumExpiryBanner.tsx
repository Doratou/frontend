import { AlertTriangle, Calendar, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/format';

export interface PremiumExpiryBannerProps {
  remainingDays: number;
  canManage: boolean;
  onRenewClick: () => void;
  onDismiss: () => void;
}

export function PremiumExpiryBanner({
  remainingDays,
  canManage,
  onRenewClick,
  onDismiss,
}: PremiumExpiryBannerProps) {
  const headline =
    remainingDays <= 0
      ? 'پریمیوم اکیپ به‌زودی تمام می‌شود'
      : `پریمیوم اکیپ تا ${formatNumber(remainingDays)} روز دیگر تمام می‌شود`;

  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-2xl border border-warning-30 bg-warning-10 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-warning-30 bg-white text-warning-60"
        >
          <AlertTriangle className="size-5.5" />
        </span>
        <div className="min-w-0 flex-1 text-right">
          <p className="text-heading-6 text-warning-60 tabular-nums">
            {headline}
          </p>
          <p className="text-caption text-neutral-80">
            بعد از آن اکیپ مستقیم وارد تسویه و سپس آرشیو می‌شود؛ به اکیپ عادی
            برنمی‌گردد.
            {canManage ? ' برای ادامه، پریمیوم را تمدید کن.' : ''}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2">
        {canManage && (
          <Button
            type="button"
            tone="accent"
            size="md"
            radius="md"
            onClick={onRenewClick}
            startIcon={<Calendar className="size-4.5" />}
            className="h-11 flex-1 px-3.5 text-accent-80 hover:text-accent-80 sm:h-9 sm:flex-none"
          >
            تمدید پریمیوم
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          tone="accent"
          size="icon-md"
          radius="md"
          aria-label="بستن اعلان"
          onClick={onDismiss}
          className="size-11 border-warning-30 bg-white text-warning-60 hover:bg-warning-20/40 sm:size-9"
        >
          <X aria-hidden="true" className="size-4.5" />
        </Button>
      </div>
    </div>
  );
}
