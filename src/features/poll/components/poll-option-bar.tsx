import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

interface PollOptionBarProps {
  label: string;
  percent: number;
  isLeading: boolean;
  isClosed: boolean;
  /** True when the current user voted for this option. */
  isSelected?: boolean;
  /** Reserve the leading indicator slot so labels stay aligned across rows. */
  showIndicator?: boolean;
  /** When set, the whole row is a button that casts the vote. */
  onSelect?: () => void;
  disabled?: boolean;
  /** Multi-choice polls use square checkboxes instead of round radios. */
  multiple?: boolean;
}

export function PollOptionBar({
  label,
  percent,
  isLeading,
  isClosed,
  isSelected = false,
  showIndicator = false,
  onSelect,
  disabled = false,
  multiple = false,
}: PollOptionBarProps) {
  const interactive = onSelect !== undefined;
  const clampedPercent = Math.max(0, Math.min(100, percent));
  const useRichLeaderFill = isLeading && clampedPercent > 0;

  const containerClass = cn(
    'relative flex min-h-8 w-full items-center overflow-hidden rounded-lg border text-start transition-colors motion-reduce:transition-none',
    isSelected || useRichLeaderFill
      ? isClosed
        ? 'border-neutral-50 bg-background'
        : 'border-primary-70 bg-background'
      : 'border-neutral-20/90 bg-background',
    interactive &&
      !isSelected &&
      !useRichLeaderFill &&
      'group cursor-pointer hover:border-primary-30 hover:bg-primary-10/20',
    interactive &&
      (isSelected || useRichLeaderFill) &&
      'group cursor-pointer hover:border-primary-80',
    interactive &&
      'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
  );

  const fillClass = cn(
    'pointer-events-none absolute inset-y-0 start-0 transition-[width] duration-300 motion-reduce:transition-none',
    useRichLeaderFill
      ? isClosed
        ? 'rounded-e-md bg-neutral-60'
        : 'rounded-e-md bg-primary-70'
      : isClosed
        ? isSelected
          ? 'bg-neutral-20/85'
          : 'bg-neutral-10/90'
        : isSelected
          ? 'bg-primary-10/90'
          : 'bg-neutral-20/50',
  );

  const renderRow = (inverted: boolean) => (
    <span className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-[11px] leading-tight">
      <span
        className={cn(
          'flex min-w-0 items-center gap-1.5',
          inverted
            ? 'font-bold text-white'
            : isSelected
              ? isClosed
                ? 'font-bold text-neutral-80'
                : 'font-bold text-primary-80'
              : 'font-medium text-primary-80',
        )}
      >
        {showIndicator && (
          <span
            aria-hidden="true"
            className={cn(
              'grid size-3.5 shrink-0 place-items-center transition-colors motion-reduce:transition-none',
              multiple ? 'rounded-[4px]' : 'rounded-full',
              inverted
                ? isSelected
                  ? cn(
                      'bg-white',
                      isClosed ? 'text-neutral-70' : 'text-primary-70',
                    )
                  : 'border-[1.5px] border-white/90 bg-transparent'
                : isSelected
                  ? cn(
                      'text-white',
                      isClosed ? 'bg-neutral-60' : 'bg-primary-70',
                    )
                  : interactive
                    ? 'border-[1.5px] border-neutral-40 bg-background group-hover:border-primary-50'
                    : 'border-[1.5px] border-neutral-30 bg-background',
            )}
          >
            {isSelected && <Check className="size-2.5" strokeWidth={3} />}
          </span>
        )}
        <span className="truncate">{label}</span>
        {!inverted && isSelected && !interactive && (
          <span className="sr-only">انتخاب شما</span>
        )}
      </span>

      <span
        className={cn(
          'shrink-0 text-[11px] tabular-nums',
          inverted
            ? 'font-extrabold text-white'
            : isSelected || useRichLeaderFill
              ? isClosed
                ? 'font-extrabold text-neutral-80'
                : 'font-extrabold text-primary-80'
              : 'font-bold text-neutral-70',
        )}
      >
        {formatNumber(percent)}٪
      </span>
    </span>
  );

  const content = (
    <>
      {clampedPercent > 0 && (
        <span
          aria-hidden="true"
          className={fillClass}
          style={{ width: `${clampedPercent}%` }}
        />
      )}

      <span className="relative z-10 block w-full">{renderRow(false)}</span>

      {useRichLeaderFill && (
        <span
          aria-hidden="true"
          style={{ clipPath: `inset(0 0 0 ${100 - clampedPercent}%)` }}
          className="pointer-events-none absolute inset-0 z-20 flex items-center transition-[clip-path] duration-300 motion-reduce:transition-none"
        >
          {renderRow(true)}
        </span>
      )}

      {!interactive && (
        <span
          role="meter"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={clampedPercent}
          className="sr-only"
        />
      )}
    </>
  );

  if (!interactive) return <div className={containerClass}>{content}</div>;

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      // aria-disabled (not disabled) keeps keyboard focus on the row during a vote.
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onSelect}
      className={containerClass}
    >
      {content}
    </button>
  );
}
