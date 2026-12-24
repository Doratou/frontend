import { Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatChance } from '@/features/lottery/format';
import { formatNumber } from '@/utils/format';
import { getOptionChance } from '@/features/lottery/utils';
import { ModeBadge } from '@/features/lottery/components/lottery-badges';
import { LotterySectionCard } from '@/features/lottery/components/lottery-section-card';
import { OptionAvatar } from '@/features/lottery/components/option-avatar';
import type {
  Lottery,
  LotteryOption,
  LotteryWinner,
} from '@/features/lottery/types';

interface LotteryDetailsCardProps {
  lottery: Lottery;
  winner: LotteryOption | null;
}

const MODE_HINT = {
  equal: 'در حالت شانس برابر، سهم همه‌ی گزینه‌ها یکسان است',
  weighted: 'در حالت وزن‌دار، سهم هر گزینه برابر درصد تعیین‌شده است',
} as const;

export function LotteryDetailsCard({
  lottery,
  winner,
}: LotteryDetailsCardProps) {
  const totalChance = lottery.options.reduce(
    (sum, option) => sum + getOptionChance(lottery, option),
    0,
  );

  return (
    <LotterySectionCard
      title={lottery.title}
      aside={<ModeBadge mode={lottery.mode} />}
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-neutral-60">
            {formatNumber(lottery.options.length)} شرکت‌کننده
          </span>
          <span className="text-xs font-medium text-secondary-70 tabular-nums">
            مجموع: {formatNumber(Math.round(totalChance))}٪
          </span>
        </div>
        <p className="text-xs text-neutral-60">{MODE_HINT[lottery.mode]}</p>
      </div>

      <ul className="flex flex-col gap-2">
        {lottery.options.map((option) => {
          const isWinner = option.id === winner?.id;
          const isDimmed = winner !== null && !isWinner;
          return (
            <li
              key={option.id}
              className={cn(
                'flex items-center gap-3 rounded-xl border border-neutral-20/80 bg-white px-3.5 py-2.5 transition-colors',
                isWinner && 'border-accent-40 bg-accent-10/45',
              )}
            >
              {option.member && (
                <OptionAvatar member={option.member} size="sm" />
              )}
              <span
                className={cn(
                  'min-w-0 flex-1 truncate text-sm font-bold text-primary-80',
                  isDimmed && 'text-neutral-60',
                )}
              >
                {option.label}
              </span>
              <span
                className={cn(
                  'inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap tabular-nums transition-all',
                  isWinner
                    ? 'text-secondary-95 bg-accent-40 shadow-[0_2px_10px_rgba(244,183,56,0.38)] ring-1 ring-accent-50/70'
                    : isDimmed
                      ? 'bg-neutral-10 text-neutral-50'
                      : 'bg-secondary-10/80 text-secondary-70',
                )}
              >
                {formatChance(getOptionChance(lottery, option))}
              </span>
            </li>
          );
        })}
      </ul>

      <LotteryResultSummary winner={winner} showSpinHint />
    </LotterySectionCard>
  );
}

export function LotteryResultSummary({
  winner,
  label = 'نتیجه‌ی قرعه‌کشی',
  showSpinHint = false,
  centered = false,
}: {
  winner: LotteryWinner | null;
  label?: string;
  showSpinHint?: boolean;
  centered?: boolean;
}) {
  return (
    <div
      role="status"
      className={cn(
        'mt-auto flex items-center gap-3.5 rounded-2xl bg-[#f3f7f8] p-3.5 sm:p-4',
        centered && 'justify-center gap-2.5 text-center',
      )}
    >
      <span
        aria-hidden="true"
        className="grid size-11 shrink-0 place-items-center rounded-xl border border-secondary-20/70 bg-secondary-10/80 text-secondary-70"
      >
        <Trophy className="size-5" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[11px] font-medium text-neutral-60">{label}</span>
        <span
          className={cn(
            'text-secondary-95 flex items-center gap-2 text-sm font-extrabold',
            centered && 'justify-center',
          )}
        >
          {winner?.member && <OptionAvatar member={winner.member} size="xs" />}
          <span className={centered ? 'min-w-0 wrap-anywhere' : 'truncate'}>
            {winner ? winner.label : 'هنوز قرعه‌کشی انجام نشده است'}
          </span>
        </span>
        {!winner && showSpinHint && (
          <span className="text-[11px] text-neutral-60">
            برای شروع، روی دکمه‌ی «بچرخون!» ضربه بزنید
          </span>
        )}
      </div>
    </div>
  );
}
