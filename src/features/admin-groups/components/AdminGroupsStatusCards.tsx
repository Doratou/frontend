import { Archive, CircleDot, Hourglass, UsersRound } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import type { AdminGroupTab } from '../types';

const cards = [
  {
    id: 'ALL',
    label: 'همهٔ اکیپ‌ها',
    icon: UsersRound,
    selectedSurface: 'border-indigo-300 bg-indigo-100 text-indigo-900',
    tone: 'bg-primary-10 text-primary-70',
  },
  {
    id: 'ACTIVE',
    label: 'فعال',
    icon: CircleDot,
    selectedSurface: 'border-emerald-300 bg-emerald-100 text-emerald-900',
    tone: 'bg-emerald-100 text-emerald-800',
  },
  {
    id: 'SETTLING',
    label: 'در حال تسویه',
    icon: Hourglass,
    selectedSurface: 'border-amber-300 bg-amber-100 text-amber-900',
    tone: 'bg-amber-100 text-amber-800',
  },
  {
    id: 'ARCHIVED',
    label: 'آرشیو شده',
    icon: Archive,
    selectedSurface: 'border-violet-300 bg-violet-100 text-violet-900',
    tone: 'bg-violet-50 text-violet-700',
  },
] as const;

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
      className="hidden grid-cols-2 gap-2.5 md:grid lg:grid-cols-4 lg:gap-4"
    >
      {cards.map(({ id, label, icon: Icon, selectedSurface, tone }) => {
        const count = counts?.[id];
        const selected = id === activeTab;

        return (
          <button
            key={id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(id)}
            className={cn(
              '@container flex min-h-17 min-w-0 cursor-pointer items-center rounded-md border px-3 py-2.5 text-start shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-70 lg:min-h-24 lg:px-4',
              selected
                ? selectedSurface
                : 'border-primary-20/65 bg-white text-primary-80 hover:border-primary-40',
            )}
          >
            <span className="flex items-center gap-2.5 @min-[165px]:gap-3">
              <span
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-full @min-[165px]:size-12',
                  selected ? 'bg-white/65' : tone,
                )}
              >
                <Icon
                  className="size-4.5 @min-[165px]:size-6"
                  aria-hidden="true"
                />
              </span>
              <span className="flex min-w-0 flex-col gap-1 @min-[165px]:flex-row @min-[165px]:items-baseline @min-[165px]:gap-2">
                <span className="text-2xl leading-none font-extrabold tabular-nums @min-[165px]:text-3xl">
                  {count === undefined ? '—' : formatNumber(count)}
                </span>
                <span
                  className={cn(
                    'text-xs leading-tight font-semibold @min-[165px]:text-sm',
                    !selected && 'text-neutral-70',
                  )}
                >
                  {label}
                </span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
