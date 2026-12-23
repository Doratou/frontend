import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import type { DashboardKpiItem } from '../types';

export interface DashboardKpiCardProps {
  item: DashboardKpiItem;
  className?: string;
}

const TONE_CLASSES: Record<DashboardKpiItem['tone'], string> = {
  primary:
    'border-primary-20/80 bg-primary-10/55 hover:border-primary-30 hover:bg-primary-10/80',
  accent:
    'border-accent-20/85 bg-accent-10/65 hover:border-accent-30 hover:bg-accent-10/90',
};

export function DashboardKpiCard({ item, className }: DashboardKpiCardProps) {
  return (
    <article
      className={cn(
        'flex min-h-[108px] flex-col justify-between rounded-2xl border px-4 py-3.5 text-right shadow-[0_2px_10px_-4px_rgba(35,31,94,0.06)] transition-[border-color,background-color,box-shadow] duration-200 md:min-h-[116px] md:px-5 md:py-4',
        TONE_CLASSES[item.tone],
        className,
      )}
    >
      <p className="text-xs font-medium text-neutral-70 md:text-[13px]">
        {item.label}
      </p>
      <p className="my-1.5 text-2xl leading-tight font-bold tracking-tight text-primary-80 tabular-nums md:text-[26px]">
        {formatNumber(item.value)}
      </p>
      <p className="text-[11px] font-medium text-neutral-50 md:text-xs">
        {item.sublabel}
      </p>
    </article>
  );
}
