import React, { useState } from 'react';
import { Plus, Tag } from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { Expense } from '../types';
import { DongPagination } from './DongPagination';
import { DongSegmentedSwitch } from './DongSegmentedSwitch';

interface DongExpensesTabProps {
  expenses: Expense[];
  totalGroupExpenses: number;
  myShareTotal: number;
  myPaidTotal: number;
  totalCount?: number;
  page?: number;
  filter?: ExpenseFilter;
  isFetching?: boolean;
  canCreateExpenses?: boolean;
  onFilterChange?: (filter: ExpenseFilter) => void;
  onPageChange?: (page: number) => void;
  onRegisterNewExpense: () => void;
  onOpenExpenseDetails: (expense: Expense) => void;
}

export type ExpenseFilter = 'all' | 'my_presence' | 'created_by_me';

export const EXPENSES_PAGE_SIZE = 8;

const FILTER_OPTIONS: { id: ExpenseFilter; label: string }[] = [
  { id: 'all', label: 'همه‌ی هزینه‌ها' },
  { id: 'my_presence', label: 'حضور من در هزینه‌ها' },
  { id: 'created_by_me', label: 'ثبت‌شده توسط من' },
];

export const DongExpensesTab: React.FC<DongExpensesTabProps> = ({
  expenses,
  totalGroupExpenses,
  myShareTotal,
  myPaidTotal,
  totalCount,
  page: controlledPage,
  filter: controlledFilter,
  isFetching = false,
  canCreateExpenses = true,
  onFilterChange,
  onPageChange,
  onRegisterNewExpense,
  onOpenExpenseDetails,
}) => {
  const [localFilter, setLocalFilter] = useState<ExpenseFilter>('all');
  const [localPage, setLocalPage] = useState(1);

  const isServerDriven = Boolean(onFilterChange && onPageChange);
  const filter = controlledFilter ?? localFilter;
  const currentPage = controlledPage ?? localPage;

  const handleFilterChange = (nextFilter: ExpenseFilter) => {
    if (onFilterChange) {
      onFilterChange(nextFilter);
    } else {
      setLocalFilter(nextFilter);
      setLocalPage(1);
    }
  };

  const handlePageChange = (nextPage: number) => {
    if (onPageChange) {
      onPageChange(nextPage);
    } else {
      setLocalPage(nextPage);
    }
  };

  const filteredExpenses = isServerDriven
    ? expenses
    : expenses.filter((e) => {
        if (filter === 'created_by_me') return e.payer.isCurrentUser;
        if (filter === 'my_presence')
          return e.viewerParticipated ?? e.myShare > 0;
        return true;
      });

  const effectiveTotalItems = isServerDriven
    ? (totalCount ?? filteredExpenses.length)
    : filteredExpenses.length;

  const totalPages = Math.max(
    1,
    Math.ceil(effectiveTotalItems / EXPENSES_PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * EXPENSES_PAGE_SIZE;
  const paginatedExpenses = isServerDriven
    ? filteredExpenses
    : filteredExpenses.slice(startIndex, startIndex + EXPENSES_PAGE_SIZE);

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {/* Mobile Compact Contextual Action Header (< sm) */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-secondary-20/80 bg-secondary-10/55 px-3.5 py-2.5 sm:hidden">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-primary-80">هزینه‌های اکیپ</h2>
          <span className="block text-[11px] font-medium text-neutral-60 tabular-nums">
            {toPersianDigits(totalCount ?? expenses.length)} هزینه • سهم من{' '}
            {formatNumber(myShareTotal)} ت
          </span>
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

      {/* Main Table Card */}
      <div className="rounded-2xl border border-secondary-20/70 bg-white p-4 shadow-xs sm:p-6">
        {/* Header row with Title & Filter Pills */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-20/70 pb-4">
          {/* Title & Count Badge (RTL Start / Right) */}
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70">
              <Tag className="size-4" />
            </div>
            <h2 className="text-heading-6 font-bold text-primary-80">
              لیست هزینه‌ها
            </h2>
            <span className="rounded-full bg-secondary-10 px-2.5 py-0.5 text-[11px] font-bold text-secondary-80 tabular-nums">
              {toPersianDigits(effectiveTotalItems)} هزینه
            </span>
          </div>

          {/* Filter Pills (RTL End / Left) */}
          <DongSegmentedSwitch
            options={FILTER_OPTIONS}
            value={filter}
            onChange={handleFilterChange}
            size="sm"
            mobileLayout="wrap"
            ariaLabel="فیلتر هزینه‌ها"
          />
        </div>

        {/* Expenses Table */}
        <div className={isFetching ? 'opacity-65 transition-opacity' : ''}>
          {paginatedExpenses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/20 py-12 text-center text-caption text-neutral-60">
              هزینه‌ای با این فیلتر یافت نشد.
            </div>
          ) : (
            <>
              {/* Mobile 2-Line Touch Cards (< sm, Zero Horizontal Scroll) */}
              <div className="divide-y divide-neutral-20/70 sm:hidden">
                {paginatedExpenses.map((expense, idx) => {
                  const rowNumber = startIndex + idx + 1;
                  return (
                    <button
                      key={expense.id}
                      type="button"
                      onClick={() => onOpenExpenseDetails(expense)}
                      className="flex min-h-16 w-full cursor-pointer flex-col gap-1.5 rounded-lg py-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-ring active:bg-secondary-10/30"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-secondary-10 text-[11px] font-extrabold text-secondary-80 tabular-nums">
                            {toPersianDigits(rowNumber)}
                          </span>
                          <span className="truncate text-caption font-bold text-primary-80">
                            {expense.title}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs font-extrabold text-primary-80 tabular-nums">
                          {formatNumber(expense.amount)} تومان
                        </span>
                      </div>

                      <div className="flex w-full items-center justify-between gap-2 ps-8">
                        <span className="truncate text-[11px] text-neutral-60">
                          پرداخت: {expense.payer.name} •{' '}
                          {toPersianDigits(expense.date)}
                        </span>
                        <span className="shrink-0 rounded-full bg-secondary-10 px-2.5 py-0.5 text-[11px] font-bold text-secondary-80 tabular-nums">
                          سهم من: {formatNumber(expense.myShare)} ت
                        </span>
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
                      <th className="px-3 py-3 text-end font-semibold">
                        سهم من
                      </th>
                      <th className="w-24 px-3 py-3 text-center font-semibold">
                        عملیات
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-20/60">
                    {paginatedExpenses.map((expense, idx) => {
                      const rowNumber = startIndex + idx + 1;
                      return (
                        <tr
                          key={expense.id}
                          onClick={() => onOpenExpenseDetails(expense)}
                          className="cursor-pointer transition-colors hover:bg-secondary-10/25"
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
                          <td className="px-3 py-3.5 text-end whitespace-nowrap">
                            <span className="inline-flex rounded-full bg-secondary-10 px-3 py-1 text-xs font-bold text-secondary-80 tabular-nums">
                              {formatNumber(expense.myShare)} تومان
                            </span>
                          </td>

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
          totalItems={effectiveTotalItems}
          totalLabelCount={effectiveTotalItems}
          itemLabel="هزینه"
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
};
