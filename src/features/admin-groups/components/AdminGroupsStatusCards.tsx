import { Archive, CircleDot, Hourglass, UsersRound } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import type { AdminGroupTab } from '../types';

const cards = [
  {
    id: 'ALL',
    label: 'همهٔ اکیپ‌ها',
    icon: UsersRound,
    surface: 'from-primary-20/65',
    iconTone: 'bg-primary-70 text-white',
    track: 'bg-primary-20',
    fill: 'bg-primary-70',
  },
  {
    id: 'ACTIVE',
    label: 'فعال',
    icon: CircleDot,
    surface: 'from-emerald-100/70',
    iconTone: 'bg-emerald-100 text-emerald-700',
    track: 'bg-emerald-100',
    fill: 'bg-emerald-600',
  },
  {
    id: 'SETTLING',
    label: 'در حال تسویه',
    icon: Hourglass,
    surface: 'from-amber-100/65',
    iconTone: 'bg-amber-100 text-amber-700',
    track: 'bg-amber-100/70',
    fill: 'bg-amber-500',
  },
  {
    id: 'ARCHIVED',
    label: 'آرشیو شده',
    icon: Archive,
    surface: 'from-violet-100/70',
    iconTone: 'bg-violet-100 text-violet-700',
    track: 'bg-violet-100',
    fill: 'bg-violet-500',
  },
] as const;

const formatPercent = new Intl.NumberFormat('fa-IR', { style: 'percent' });

interface AdminGroupsStatusCardsProps {
  activeTab: AdminGroupTab;
  counts?: Record<AdminGroupTab, number>;
  onChange: (tab: AdminGroupTab) => void;
}

export function AdminGroupsStatusCards({
  activeTab,
  counts,
  onChange,
}: AdminGroupsStatusCardsProps) {
  return (
    <div
      role="group"
      aria-label="فیلتر وضعیت اکیپ‌ها"
      className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4"
    >
      {cards.map(
        ({ id, label, icon: Icon, surface, iconTone, track, fill }) => {
          const count = counts?.[id];
          const ratio = counts?.ALL ? Math.min(1, counts[id] / counts.ALL) : 0;
          const selected = id === activeTab;

          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(id)}
              className={cn(
                'flex min-w-0 cursor-pointer flex-col gap-3 rounded-2xl border bg-white bg-linear-to-bl via-white to-white p-3 text-start shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-70 lg:rounded-3xl lg:p-4',
                surface,
                selected ? 'border-primary-70' : 'border-primary-20/70',
              )}
            >
              <span className="flex items-start gap-2.5 lg:gap-3">
                <span
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-xl lg:size-12 lg:rounded-2xl',
                    iconTone,
                  )}
                >
                  <Icon className="size-4.5 lg:size-6" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-2xl leading-none font-extrabold text-primary-80 tabular-nums lg:text-3xl">
                    {count === undefined ? '—' : formatNumber(count)}
                  </span>
                  <span className="text-xs font-bold text-primary-80 lg:text-sm">
                    {label}
                  </span>
                  <span className="text-[11px] font-medium text-neutral-60 lg:text-xs">
                    {id === 'ALL'
                      ? 'مجموع ثبت‌شده'
                      : count === undefined
                        ? '—'
                        : count === 0
                          ? 'بدون مورد'
                          : `${formatPercent.format(ratio)} از کل`}
                  </span>
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'mt-auto h-1.5 overflow-hidden rounded-full',
                  track,
                )}
              >
                <span
                  className={cn('block h-full rounded-full', fill)}
                  style={{ width: `${ratio * 100}%` }}
                />
              </span>
            </button>
          );
        },
      )}
    </div>
  );
}
