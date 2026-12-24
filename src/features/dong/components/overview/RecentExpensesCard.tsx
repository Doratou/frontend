import { Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { Expense } from '../../types';

export function RecentExpensesCard({
  expenses,
  onViewAll,
  onOpenExpense,
  mobile = false,
  compact = false,
  hidePersonal = false,
  className,
}: {
  expenses: Expense[];
  onViewAll: () => void;
  onOpenExpense: (expense: Expense) => void;
  mobile?: boolean;
  compact?: boolean;
  hidePersonal?: boolean;
  className?: string;
}) {
  return (
    <section
      aria-label="آخرین هزینه‌ها"
      className={cn(
        'min-w-0 rounded-2xl border',
        compact
          ? 'border-neutral-20/80 bg-card px-3 py-2.5'
          : mobile
            ? 'border-neutral-20/80 bg-card p-3.5'
            : 'border-secondary-20/70 bg-white p-5 shadow-xs',
        className,
      )}
    >
      <header
        className={cn(
          'flex items-center justify-between gap-2',
          compact ? 'mb-1' : mobile ? 'mb-2.5' : 'mb-4',
        )}
      >
        <div className="flex items-center gap-2">
          <div className="grid size-7 shrink-0 place-items-center rounded-lg bg-secondary-10 text-secondary-70">
            <Tag
              aria-hidden="true"
              className={mobile ? 'size-3.5' : 'size-4'}
            />
          </div>
          <h2
            className={cn(
              'font-bold text-primary-80',
              mobile || compact ? 'text-sm' : 'text-heading-6',
            )}
          >
            آخرین هزینه‌ها
          </h2>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className={cn(
            'cursor-pointer rounded-lg text-secondary-80 focus-visible:outline-2 focus-visible:outline-ring',
            compact
              ? 'min-h-8 px-1 text-[11px] font-bold hover:underline'
              : mobile
                ? 'min-h-11 px-2 text-xs font-bold'
                : 'px-1 py-0.5 text-caption font-medium hover:underline',
          )}
        >
          مشاهده همه
        </button>
      </header>
      {expenses.length === 0 ? (
        <p
          className={cn(
            'text-center text-caption text-neutral-60',
            compact ? 'py-2' : mobile ? 'py-6' : 'py-8',
          )}
        >
          هنوز هزینه‌ای ثبت نشده است.
        </p>
      ) : (
        <div className="divide-y divide-neutral-20/70">
          {expenses.slice(0, 4).map((expense) => (
            <button
              key={expense.id}
              type="button"
              onClick={() => onOpenExpense(expense)}
              className={cn(
                'flex w-full cursor-pointer items-center justify-between text-start transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                compact
                  ? 'min-h-11 gap-2 rounded-lg py-1.5 hover:bg-secondary-10/35'
                  : mobile
                    ? 'min-h-14 gap-2.5 rounded-lg py-2.5 active:bg-secondary-10/30'
                    : 'gap-3 rounded-xl px-3 py-3 hover:bg-secondary-10/35',
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-caption font-bold text-primary-80">
                  {expense.title}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-neutral-60">
                  {!mobile && 'پرداخت: '}
                  {expense.payer.name}
                  {!compact && ` • ${toPersianDigits(expense.date)}`}
                </span>
              </span>
              <span className="shrink-0 text-end">
                <span
                  className={cn(
                    'block text-primary-80 tabular-nums',
                    mobile
                      ? 'text-xs font-extrabold'
                      : 'text-caption font-bold',
                  )}
                >
                  {formatNumber(expense.amount)} {mobile ? 'ت' : 'تومان'}
                </span>
                {!compact && !hidePersonal && (
                  <span
                    className={cn(
                      'mt-0.5 block text-[11px] text-secondary-80 tabular-nums',
                      mobile ? 'font-semibold' : 'font-medium',
                    )}
                  >
                    سهم من: {formatNumber(expense.myShare)}
                    {!mobile && ' تومان'}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
