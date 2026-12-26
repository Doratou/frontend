import { Plus, Receipt, Tag } from 'lucide-react';
import { SegmentedSwitch } from '@/components/custom/segmented-switch';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { EXPENSES_PAGE_SIZE } from '../constants';
import type { Expense, ExpenseFilter } from '../types';
import { DongPagination } from './DongPagination';

export { EXPENSES_PAGE_SIZE, type ExpenseFilter };

interface DongExpensesTabProps {
  expenses: Expense[];
  totalGroupExpenses: number;
  myShareTotal: number;
  myPaidTotal: number;
  totalCount: number;
  page: number;
  filter: ExpenseFilter;
  isFetching?: boolean;
  canCreateExpenses?: boolean;
  onFilterChange: (filter: ExpenseFilter) => void;
  onPageChange: (page: number) => void;
  onRegisterNewExpense: () => void;
  onOpenExpenseDetails: (expense: Expense) => void;
}

const FILTER_OPTIONS: { id: ExpenseFilter; label: string }[] = [
  { id: 'all', label: 'همه‌ی هزینه‌ها' },
  { id: 'my_presence', label: 'حضور من در هزینه‌ها' },
  { id: 'created_by_me', label: 'ثبت‌شده توسط من' },
];

const MOBILE_FILTER_OPTIONS: { id: ExpenseFilter; label: string }[] = [
  { id: 'all', label: 'همه‌ی هزینه‌ها' },
  { id: 'my_presence', label: 'سهم من' },
  { id: 'created_by_me', label: 'ثبت‌شده توسط من' },
];

export function DongExpensesTab({
  expenses,
  totalGroupExpenses,
  myShareTotal,
  myPaidTotal,
  totalCount,
  page,
  filter,
  isFetching = false,
  canCreateExpenses = true,
  onFilterChange,
  onPageChange,
  onRegisterNewExpense,
  onOpenExpenseDetails,
}: DongExpensesTabProps) {
  'use memo';

  const admin = useGroupAdminMode();
  const totalPages = Math.max(1, Math.ceil(totalCount / EXPENSES_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * EXPENSES_PAGE_SIZE;

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {!admin && <>
      {/* Mobile Compact Contextual Action Header (< sm) */}
      <div className="flex items-end justify-between gap-3 rounded-2xl bg-linear-to-r from-[#005249] to-[#018576] px-4 py-3.5 text-white shadow-md sm:hidden">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-bold text-white">
              هزینه‌های اکیپ
            </h2>
            <span className="shrink-0 rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-medium text-white/90 tabular-nums">
              {toPersianDigits(totalCount ?? expenses.length)} مورد
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] text-white/80">سهم شما:</span>
            <p className="flex items-baseline gap-1 text-white">
              <span className="text-lg font-extrabold tabular-nums">
                {formatNumber(myShareTotal)}
              </span>
              <span className="text-xs font-bold text-white/90">تومان</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={!canCreateExpenses}
          onClick={onRegisterNewExpense}
          className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-linear-to-b from-[#ffd966] to-[#f4b738] px-3.5 text-xs font-bold text-[#281e62] shadow-[0_3px_10px_rgba(40,30,98,0.12)] transition-colors hover:brightness-105 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="size-4" />
          <span>هزینه جدید</span>
        </button>
      </div>

      {/* Desktop Top CTA Banner + 3 Mini Stats (>= sm) */}
      <div className="hidden grid-cols-1 gap-4 sm:grid lg:grid-cols-12">
        {/* CTA Banner (Right in RTL) */}
        <div className="relative flex flex-col items-center justify-between gap-4 overflow-hidden rounded-3xl bg-linear-to-r from-[#005249] to-[#018576] p-6 text-white shadow-md sm:flex-row lg:col-span-6">
          <div className="flex flex-col gap-1 text-start">
            <h2 className="text-heading-6 font-bold text-white">
              هزینه‌ای خرج کرده‌اید؟
            </h2>
            <p className="max-w-md text-caption text-white/90">
              فاکتور را بارگذاری کنید و تعیین کنید هزینه بین چه کسانی و چطور
              تقسیم شود.
            </p>
          </div>

          <button
            type="button"
            disabled={!canCreateExpenses}
            onClick={onRegisterNewExpense}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-linear-to-b from-[#ffd966] to-[#f4b738] px-5 py-2.5 text-button-sm font-bold text-[#281e62] shadow-[0_4px_12px_rgba(0,0,0,0.16)] transition-colors hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="size-4" />
            ثبت هزینه‌ی جدید
          </button>
        </div>

        {/* 3 Stats (Left in RTL) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-6">
          <div className="flex flex-col justify-center rounded-2xl border border-secondary-20/70 bg-white p-4 text-center shadow-xs">
            <span className="mb-1 text-caption text-neutral-60">
              سهم من (تومان)
            </span>
            <span className="text-heading-6 font-bold text-primary-80 tabular-nums">
              {formatNumber(myShareTotal)}
            </span>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-secondary-20/70 bg-white p-4 text-center shadow-xs">
            <span className="mb-1 text-caption text-neutral-60">
              پرداختی من (تومان)
            </span>
            <span className="text-heading-6 font-bold text-primary-80 tabular-nums">
              {formatNumber(myPaidTotal)}
            </span>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-secondary-20/70 bg-white p-4 text-center shadow-xs">
            <span className="mb-1 text-caption text-neutral-60">
              کل هزینه‌ها (تومان)
            </span>
            <span className="text-heading-6 font-bold text-primary-80 tabular-nums">
              {formatNumber(totalGroupExpenses)}
            </span>
          </div>
        </div>
      </div>

      </>}
      {/* Main Table Card */}
      <div className="rounded-2xl border border-neutral-20/80 bg-white p-4 shadow-xs sm:p-6">
        {/* Header row with Title & Filter Pills */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:border-b sm:border-neutral-20/70 sm:pb-4">
          {/* Title & Count Badge (RTL Start / Right) */}
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-full bg-neutral-10 text-neutral-60 sm:hidden">
              <Receipt className="size-4.5" aria-hidden="true" />
            </div>
            <div className="hidden size-8 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70 sm:flex">
              <Tag className="size-4" aria-hidden="true" />
            </div>
            <h2 className="text-heading-6 font-bold text-neutral-80">
              لیست هزینه‌ها
            </h2>
            <span className="text-xs font-medium text-neutral-60 tabular-nums sm:rounded-full sm:bg-secondary-10 sm:px-2.5 sm:py-0.5 sm:text-[11px] sm:font-bold sm:text-secondary-80">
              <span className="sm:hidden">
                ({toPersianDigits(totalCount)} هزینه)
              </span>
              <span className="hidden sm:inline">
                {toPersianDigits(totalCount)} هزینه
              </span>
            </span>
          </div>

          {/* Mobile Underline Tabs (< sm) */}
          <div
            role="radiogroup"
            aria-label="فیلتر هزینه‌ها"
            className="flex w-full items-center justify-between gap-2 border-b border-neutral-20/80 sm:hidden"
          >
            {(admin ? MOBILE_FILTER_OPTIONS.filter((option) => option.id === 'all') : MOBILE_FILTER_OPTIONS).map((option) => {
              const isSelected = filter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onFilterChange(option.id)}
                  className={`-mb-px inline-flex min-h-9 shrink-0 cursor-pointer items-center justify-center border-b-2 px-1.5 pb-2 text-xs whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-secondary-60 ${
                    isSelected
                      ? 'border-secondary-70 font-bold text-secondary-70'
                      : 'border-transparent font-medium text-neutral-60 hover:text-neutral-80'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {/* Desktop Filter Pills (>= sm) */}
          <div className="hidden sm:block">
            <SegmentedSwitch
              options={admin ? FILTER_OPTIONS.filter((option) => option.id === 'all') : FILTER_OPTIONS}
              value={filter}
              onChange={onFilterChange}
              size="sm"
              mobileLayout="wrap"
              ariaLabel="فیلتر هزینه‌ها"
            />
          </div>
        </div>

        {/* Expenses Table */}
        <div className={isFetching ? 'opacity-65 transition-opacity' : ''}>
          {expenses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/20 py-12 text-center text-caption text-neutral-60">
              هزینه‌ای با این فیلتر یافت نشد.
            </div>
          ) : (
            <>
              {/* Mobile 2-Line Touch Cards (< sm, Zero Horizontal Scroll) */}
              <div className="flex flex-col gap-2.5 sm:hidden">
                {expenses.map((expense, idx) => {
                  const rowNumber = startIndex + idx + 1;
                  return (
                    <button
                      key={expense.id}
                      type="button"
                      onClick={() => onOpenExpenseDetails(expense)}
                      className="flex min-h-16 w-full cursor-pointer flex-col gap-2.5 rounded-2xl border border-neutral-20/75 bg-neutral-10/25 p-3 text-start transition-colors hover:border-secondary-30 hover:bg-secondary-10/15 focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.99]"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-[11px] font-extrabold text-secondary-80 tabular-nums">
                            {toPersianDigits(rowNumber)}
                          </span>
                          <span className="truncate text-xs font-bold text-primary-80">
                            {expense.title}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs font-extrabold text-primary-80 tabular-nums">
                          {formatNumber(expense.amount)}{' '}
                          <span className="text-[11px] font-bold text-neutral-70">
                            تومان
                          </span>
                        </span>
                      </div>

                      <div className="flex w-full items-center justify-between gap-2 border-t border-neutral-20/60 pt-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <UserAvatar
                            name={expense.payer.name}
                            avatarUrl={expense.payer.avatarUrl}
                            fallbackAvatarUrl={expense.payer.fallbackAvatarUrl}
                            size="xs"
                            className="size-5 shrink-0 ring-1 ring-primary-20/70"
                          />
                          <span className="truncate text-[11px] font-medium text-neutral-70">
                            {expense.payer.name}
                          </span>
                        </div>

                        {!admin && (
                          <span className="shrink-0 rounded-full bg-secondary-10 px-2.5 py-0.5 text-[11px] font-bold text-secondary-80 tabular-nums">
                            سهم من: {formatNumber(expense.myShare)} ت
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Desktop Expenses Table (>= sm) */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full text-start text-caption">
                  <thead>
                    <tr className="border-b border-neutral-20/70 text-[11px] text-neutral-60">
                      <th className="w-12 px-2 py-3 text-center font-semibold">
                        ردیف
                      </th>
                      <th className="px-3 py-3 text-start font-semibold">
                        عنوان هزینه
                      </th>
                      <th className="px-3 py-3 text-start font-semibold">
                        پرداخت‌کننده
                      </th>
                      <th className="px-3 py-3 text-center font-semibold">
                        تاریخ
                      </th>
                      <th className="px-3 py-3 text-end font-semibold">
                        مبلغ کل
                      </th>
                      {!admin && <th className="px-3 py-3 text-end font-semibold">
                        سهم من
                      </th>}
                      <th className="w-24 px-3 py-3 text-center font-semibold">
                        عملیات
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-20/60">
                    {expenses.map((expense, idx) => {
                      const rowNumber = startIndex + idx + 1;
                      return (
                        <tr
                          key={expense.id}
                          tabIndex={0}
                          role="button"
                          onClick={() => onOpenExpenseDetails(expense)}
                          onKeyDown={(e) => {
                            if (e.target !== e.currentTarget) return;
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onOpenExpenseDetails(expense);
                            }
                          }}
                          className="cursor-pointer transition-colors hover:bg-secondary-10/25 focus-visible:bg-secondary-10/25 focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          {/* Clean Row Number Badge (no icons) */}
                          <td className="px-2 py-3.5 text-center">
                            <span className="inline-flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-xs font-extrabold text-secondary-80 tabular-nums">
                              {toPersianDigits(rowNumber)}
                            </span>
                          </td>

                          {/* Title & Subtitle */}
                          <td className="px-3 py-3.5">
                            <div className="flex flex-col">
                              <span className="font-bold text-primary-80">
                                {expense.title}
                              </span>
                              {expense.subtitle && (
                                <span className="mt-0.5 text-[11px] text-neutral-60">
                                  {expense.subtitle}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Payer */}
                          <td className="px-3 py-3.5">
                            <div className="flex items-center gap-2">
                              <UserAvatar
                                name={expense.payer.name}
                                avatarUrl={expense.payer.avatarUrl}
                                fallbackAvatarUrl={
                                  expense.payer.fallbackAvatarUrl
                                }
                                size="sm"
                                className="size-7 ring-1 ring-primary-20/75"
                              />
                              <span className="font-medium text-neutral-80">
                                {expense.payer.name}
                              </span>
                            </div>
                          </td>

                          {/* Date */}
                          <td className="px-3 py-3.5 text-center font-medium whitespace-nowrap text-neutral-60">
                            {toPersianDigits(expense.date)}
                          </td>

                          {/* Total Amount */}
                          <td className="px-3 py-3.5 text-end font-bold whitespace-nowrap text-primary-80 tabular-nums">
                            {formatNumber(expense.amount)}{' '}
                            <span className="text-[11px] font-medium text-neutral-60">
                              تومان
                            </span>
                          </td>

                          {/* My Share */}
                          {!admin && <td className="px-3 py-3.5 text-end whitespace-nowrap">
                            <span className="inline-flex rounded-full bg-secondary-10 px-3 py-1 text-xs font-bold text-secondary-80 tabular-nums">
                              {formatNumber(expense.myShare)} تومان
                            </span>
                          </td>}

                          {/* Actions */}
                          <td className="px-3 py-3.5 text-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenExpenseDetails(expense);
                              }}
                              className="cursor-pointer rounded-full border border-neutral-20 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-70 transition-colors hover:border-secondary-40 hover:bg-secondary-10/40 hover:text-primary-80 focus-visible:outline-2 focus-visible:outline-ring"
                            >
                              جزئیات
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Pagination Footer */}
        <DongPagination
          page={safePage}
          pageSize={EXPENSES_PAGE_SIZE}
          totalItems={totalCount}
          totalLabelCount={totalCount}
          itemLabel="هزینه"
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
}
