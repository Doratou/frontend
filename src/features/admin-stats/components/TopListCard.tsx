import { toPersianDigits } from '@/utils/format';
import type { TopListItem } from '../types';

export interface TopListCardProps {
  title: string;
  items: TopListItem[];
}

function getRankBadgeClass(rank: number): string {
  if (rank === 1) {
    return 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 shadow-[0_2px_6px_-1px_rgba(245,158,11,0.45)]';
  }
  if (rank === 2) {
    return 'bg-gradient-to-b from-slate-200 to-slate-400 text-slate-800 shadow-[0_2px_4px_-1px_rgba(100,116,139,0.3)]';
  }
  if (rank === 3) {
    return 'bg-gradient-to-b from-orange-200 to-amber-600/80 text-amber-950 shadow-[0_2px_4px_-1px_rgba(180,83,9,0.3)]';
  }
  return 'bg-primary-10 text-primary-60';
}

export function TopListCard({ title, items }: TopListCardProps) {
  return (
    <div className="flex flex-col rounded-2xl border border-primary-20/75 bg-white p-3.5 shadow-[0_2px_10px_-4px_rgba(35,31,94,0.06)]">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h3 className="text-right text-sm font-bold text-primary-80">
          {title}
        </h3>
        <span className="shrink-0 rounded-full bg-primary-10/80 px-2.5 py-0.5 text-[11px] font-medium text-neutral-60">
          ۵ مورد برتر
        </span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-xl bg-primary-10/30 py-6 text-xs font-medium text-neutral-50">
          داده‌ای برای نمایش وجود ندارد
        </div>
      ) : (
        <ol className="m-0 flex list-none flex-col divide-y divide-primary-20/40 p-0">
          {items.map((item) => {
            const isTop = item.rank === 1;
            return (
              <li
                key={`${item.rank}-${item.name}`}
                className={`flex items-center justify-between gap-2 px-2 py-2 text-xs transition-colors ${
                  isTop
                    ? 'rounded-xl bg-accent-10/85'
                    : 'hover:bg-primary-10/35'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${getRankBadgeClass(item.rank)}`}
                  >
                    {toPersianDigits(item.rank)}
                  </span>
                  <span
                    className={`truncate text-primary-80 ${
                      isTop ? 'font-bold' : 'font-semibold'
                    }`}
                  >
                    {item.name}
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                    isTop
                      ? 'border-accent-30/70 bg-accent-20/70 text-accent-80'
                      : 'border-neutral-20/80 bg-neutral-10 text-primary-70'
                  }`}
                >
                  {item.valueLabel}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
