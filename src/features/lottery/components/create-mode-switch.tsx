import { cn } from '@/lib/utils';
import type { LotteryMode } from '@/features/lottery/types';

const MODES: ReadonlyArray<{
  id: LotteryMode;
  label: string;
  description: string;
}> = [
  {
    id: 'equal',
    label: 'شانس برابر',
    description: 'شانس یکسان برای همه',
  },
  {
    id: 'weighted',
    label: 'وزن‌دار (درصدی)',
    description: 'بر اساس امتیاز یا درصد',
  },
];

interface CreateModeSwitchProps {
  value: LotteryMode;
  onChange: (mode: LotteryMode) => void;
}

export function CreateModeSwitch({ value, onChange }: CreateModeSwitchProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <h3 className="text-neutral-90 text-[13px] font-bold md:text-heading-mobile-6">
        نوع شانس
      </h3>
      <div
        role="radiogroup"
        aria-label="نوع شانس"
        className="grid grid-cols-2 gap-2.5"
      >
        {MODES.map((mode) => {
          const selected = value === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(mode.id)}
              className={cn(
                'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-start transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                selected
                  ? 'border-primary-60 bg-primary-10/35'
                  : 'border-neutral-20 bg-background hover:border-primary-30',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors',
                  selected ? 'border-primary-70' : 'border-neutral-30',
                )}
              >
                {selected && (
                  <span className="size-2.5 rounded-full bg-primary-70" />
                )}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[13px] font-bold text-primary-80 md:text-button-sm">
                  {mode.label}
                </span>
                <span className="text-xs leading-snug text-neutral-60 md:text-caption">
                  {mode.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
