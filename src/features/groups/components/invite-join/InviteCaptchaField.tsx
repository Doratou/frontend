import { RefreshCw } from 'lucide-react';
import { TextField } from '@/components/custom/text-field';
import { Skeleton } from '@/components/ui/skeleton';
import type { CaptchaChallenge } from '@/lib/api/captcha';
import { cn } from '@/lib/utils';

interface InviteCaptchaFieldProps {
  challenge?: CaptchaChallenge;
  isLoading?: boolean;
  isRefreshing?: boolean;
  isLoadError?: boolean;
  value: string;
  onChange: (value: string) => void;
  onRefresh: () => void;
  disabled?: boolean;
  error?: string;
}

export function InviteCaptchaField({
  challenge,
  isLoading = false,
  isRefreshing = false,
  isLoadError = false,
  value,
  onChange,
  onRefresh,
  disabled,
  error,
}: InviteCaptchaFieldProps) {
  const showSkeleton = isLoading || isRefreshing;

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-start text-caption font-medium text-neutral-70">
        کد امنیتی (کپچا)
      </span>
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={disabled || showSkeleton}
          aria-label="دریافت کد امنیتی جدید"
          title="کد جدید"
          className={cn(
            'grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-neutral-30 bg-white text-neutral-70 transition-colors hover:border-primary-30 hover:bg-primary-10/60 hover:text-primary-70',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          <RefreshCw
            className={cn('size-4.5', isRefreshing && 'animate-spin')}
            aria-hidden="true"
          />
        </button>

        <div className="relative flex h-11 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-200/80 bg-amber-50/90 select-none sm:w-36">
          {showSkeleton ? (
            <Skeleton className="size-full rounded-none" />
          ) : isLoadError || !challenge ? (
            <span className="px-2 text-center text-[11px] font-medium text-danger-60">
              خطا در بارگذاری
            </span>
          ) : (
            <img
              src={challenge.imageBase64}
              alt="تصویر کد امنیتی"
              draggable={false}
              className="size-full object-contain px-1"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <TextField
            label="کد امنیتی"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            dir="ltr"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            disabled={disabled || isLoadError || !challenge}
            error={error}
            fieldSize="md"
            className="text-center font-mono tracking-wider"
          />
        </div>
      </div>
    </div>
  );
}
