import { Plus } from 'lucide-react';
import emptyWheelImg from '@/assets/lottery/empty-wheel.jpg';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/format';
import { cn } from '@/lib/utils';

const STEPS = [
  'عنوان و گزینه‌ها را وارد کنید',
  'نوع قرعه‌کشی را انتخاب کنید',
  'گردونه را بچرخانید و نتیجه را ببینید',
];

interface LotteryEmptyStateProps {
  onCreate: () => void;
  disabled?: boolean;
  compact?: boolean;
}

export function LotteryEmptyState({
  onCreate,
  disabled = false,
  compact = false,
}: LotteryEmptyStateProps) {
  return (
    <section
      aria-label="هنوز قرعه‌کشی‌ای نساخته‌اید"
      className={cn(
        'border-secondary-25 flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-white px-4 py-6 text-center sm:px-8 sm:py-8',
        compact && 'justify-center gap-3 px-3 py-4 sm:px-3 sm:py-4',
      )}
    >
      {!compact && (
        <img
          src={emptyWheelImg}
          alt=""
          aria-hidden="true"
          className="-my-2 size-36 object-contain mix-blend-multiply select-none sm:size-42"
        />
      )}

      <div className="flex flex-col items-center gap-2">
        <h2
          className={cn(
            'text-secondary-95 font-extrabold',
            compact ? 'text-sm' : 'text-base sm:text-lg',
          )}
        >
          هنوز قرعه‌کشی‌ای نساخته‌اید
        </h2>
        {!compact && (
          <p className="max-w-xs text-xs leading-6 text-neutral-60 sm:max-w-md sm:text-sm sm:leading-7">
            برای شروع، اول یک قرعه‌کشی بسازید و گزینه‌هایش را مشخص کنید. بعد از
            آن می‌توانید گردونه را بچرخانید و نتیجه را ببینید.
          </p>
        )}
      </div>

      <Button
        tone="secondary"
        size={compact ? 'md' : 'lg'}
        radius="md"
        disabled={disabled}
        onClick={onCreate}
        className="px-6 shadow-xs"
        endIcon={<Plus className="size-4" />}
      >
        ساخت قرعه‌کشی جدید
      </Button>

      {!compact && (
        <div className="mt-1 w-full rounded-2xl border border-secondary-20/70 bg-secondary-10/35 p-4 text-start sm:px-6 sm:py-3.5">
          <p className="mb-3 text-xs font-semibold text-neutral-70 sm:hidden">
            مراحل قرعه‌کشی در ۳ قدم ساده
          </p>
          <ol className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-around sm:gap-4">
            {STEPS.map((step, index) => (
              <li
                key={step}
                className="text-neutral-90 flex items-center gap-2.5 text-xs font-medium sm:text-[13px]"
              >
                <span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-full border border-secondary-30 bg-secondary-10 text-xs font-bold text-secondary-70"
                >
                  {formatNumber(index + 1)}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
