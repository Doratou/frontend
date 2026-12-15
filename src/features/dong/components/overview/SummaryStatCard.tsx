import type { ReactNode } from 'react';

type SummaryStatIllustrationProps =
  | {
      illustrationSrc: string;
      illustrationWidth: number;
      illustrationHeight: number;
      renderIllustration?: never;
    }
  | {
      renderIllustration: (className: string) => ReactNode;
      illustrationSrc?: never;
      illustrationWidth?: never;
      illustrationHeight?: never;
    };

export type SummaryStatCardProps = {
  title: string;
  value: string;
  unit: string;
  icon: ReactNode;
  iconBgClass: string;
} & SummaryStatIllustrationProps;

const STAT_ILLUSTRATION_CLASS =
  'h-11 w-15 shrink-0 object-contain object-bottom select-none sm:h-15 sm:w-21 @[220px]/stat:h-17 @[220px]/stat:w-24 @[270px]/stat:h-20 @[270px]/stat:w-28';

function getValueSizeClass(length: number): string {
  if (length >= 12) {
    return 'text-xs sm:text-[13px] @[220px]/stat:text-sm @[270px]/stat:text-[15px]';
  }
  if (length >= 9) {
    return 'text-[13px] sm:text-sm @[220px]/stat:text-[15px] @[270px]/stat:text-base';
  }
  return 'text-sm sm:text-base @[220px]/stat:text-lg @[270px]/stat:text-xl';
}

export function SummaryStatCard({
  title,
  value,
  unit,
  icon,
  iconBgClass,
  illustrationSrc,
  illustrationWidth,
  illustrationHeight,
  renderIllustration,
}: SummaryStatCardProps) {
  return (
    <div className="@container/stat h-full">
      <div className="relative flex h-full min-h-[118px] flex-col justify-between overflow-hidden rounded-2xl border border-secondary-20/80 bg-card p-2.5 shadow-xs transition-colors hover:border-secondary-50/70 sm:min-h-[126px] sm:p-3.5 @[240px]/stat:p-4">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="inline-flex min-w-0 items-center rounded-full bg-secondary-10 px-2 py-0.5 ring-1 ring-secondary-20/60 sm:px-2.5">
            <span className="truncate text-[11px] font-bold text-primary-80 @[230px]/stat:text-xs">
              {title}
            </span>
          </div>

          <div
            className={`flex size-6 shrink-0 items-center justify-center rounded-lg border border-secondary-20/70 sm:size-8 sm:rounded-xl @[240px]/stat:size-9 ${iconBgClass}`}
          >
            {icon}
          </div>
        </div>

        <div className="mt-2 flex items-end justify-between gap-1 sm:mt-2.5 sm:gap-1.5">
          <div className="min-w-0 pb-0.5">
            <span
              title={value}
              className={`block truncate font-extrabold text-primary-80 tabular-nums ${getValueSizeClass(value.length)}`}
            >
              {value}
            </span>
            <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-neutral-60 @[240px]/stat:text-xs">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-secondary-60"
              />
              {unit}
            </span>
          </div>

          {renderIllustration ? (
            renderIllustration(STAT_ILLUSTRATION_CLASS)
          ) : (
            <img
              src={illustrationSrc}
              alt=""
              aria-hidden="true"
              width={illustrationWidth}
              height={illustrationHeight}
              draggable={false}
              className={`pointer-events-none ${STAT_ILLUSTRATION_CLASS}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}
