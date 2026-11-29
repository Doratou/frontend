import React, { useState } from 'react';
import { Plus, Tag, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { Expense } from '../types';

interface DongExpensesTabProps {
  expenses: Expense[];
  totalGroupExpenses: number;
  myShareTotal: number;
  myPaidTotal: number;
  totalCount?: number;
  onRegisterNewExpense: () => void;
  onOpenExpenseDetails: (expense: Expense) => void;
}

type ExpenseFilter = 'all' | 'my_presence' | 'created_by_me';

export const DongExpensesTab: React.FC<DongExpensesTabProps> = ({
  expenses,
  totalGroupExpenses,
  myShareTotal,
  myPaidTotal,
  totalCount,
  onRegisterNewExpense,
  onOpenExpenseDetails,
}) => {
  const [filter, setFilter] = useState<ExpenseFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredExpenses = expenses.filter((e) => {
    if (filter === 'created_by_me') return e.payer.isCurrentUser;
    if (filter === 'my_presence') return e.myShare > 0;
    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Top Banner + 3 Mini Stats */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 3 Stats (Left) */}
        <div className="grid grid-cols-3 gap-3 lg:col-span-6">
          <div className="flex flex-col justify-center rounded-2xl border border-secondary-20/70 bg-white p-4 shadow-xs text-center">
            <span className="text-caption text-neutral-50 mb-1">
              سهم من (تومان)
            </span>
            <span className="text-heading-6 font-bold text-primary-80">
              {formatNumber(myShareTotal)}
            </span>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-secondary-20/70 bg-white p-4 shadow-xs text-center">
            <span className="text-caption text-neutral-50 mb-1">
              پرداختی من (تومان)
            </span>
            <span className="text-heading-6 font-bold text-primary-80">
              {formatNumber(myPaidTotal)}
            </span>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-secondary-20/70 bg-white p-4 shadow-xs text-center">
            <span className="text-caption text-neutral-50 mb-1">
              کل هزینه‌ها (تومان)
            </span>
            <span className="text-heading-6 font-bold text-primary-80">
              {formatNumber(totalGroupExpenses)}
            </span>
          </div>
        </div>

        {/* CTA Banner (Right) */}
        <div className="relative flex flex-col sm:flex-row items-center justify-between overflow-hidden rounded-3xl bg-gradient-to-r from-[#005249] to-[#018576] p-6 text-white shadow-md lg:col-span-6 gap-4">
          <div className="flex flex-col gap-1 text-right">
            <h3 className="text-heading-6 font-bold text-white">
              هزینه‌ای خرج کرده‌اید؟
            </h3>
            <p className="text-caption text-white/80 max-w-md">
              فاکتور را بارگذاری کنید و تعیین کنید هزینه بین چه کسانی و چطور تقسیم شود.
            </p>
          </div>

          <button
            type="button"
            onClick={onRegisterNewExpense}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-accent-40 px-5 py-2.5 text-button-sm font-bold text-accent-80 shadow-md transition-all hover:bg-accent-30 active:scale-97 cursor-pointer"
          >
            <Plus className="size-4" />
            ثبت هزینه‌ی جدید
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="rounded-2xl border border-secondary-20/70 bg-white p-6 shadow-xs">
        {/* Header row with Filters & Count */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-5 border-b border-neutral-20/70">
          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 rounded-xl bg-neutral-10 p-1 border border-neutral-20">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-lg px-3.5 py-1.5 text-caption font-bold transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-secondary-70 text-white shadow-xs'
                  : 'text-neutral-60 hover:text-neutral-80'
              }`}
            >
              همه‌ی هزینه‌ها
            </button>
            <button
              type="button"
              onClick={() => setFilter('my_presence')}
              className={`rounded-lg px-3.5 py-1.5 text-caption font-bold transition-all cursor-pointer ${
                filter === 'my_presence'
                  ? 'bg-secondary-70 text-white shadow-xs'
                  : 'text-neutral-60 hover:text-neutral-80'
              }`}
            >
              حضور من در هزینه‌ها
            </button>
            <button
              type="button"
              onClick={() => setFilter('created_by_me')}
              className={`rounded-lg px-3.5 py-1.5 text-caption font-bold transition-all cursor-pointer ${
                filter === 'created_by_me'
                  ? 'bg-secondary-70 text-white shadow-xs'
                  : 'text-neutral-60 hover:text-neutral-80'
              }`}
            >
              ثبت‌شده توسط من
            </button>
          </div>

          {/* Title & Count Badge */}
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
              <Tag className="size-4" />
            </div>
            <span className="text-caption font-bold text-primary-80">
              لیست هزینه‌ها
            </span>
            <span className="rounded-full bg-secondary-10 border border-secondary-30 px-2.5 py-0.5 text-caption font-medium text-secondary-80">
              {toPersianDigits(filteredExpenses.length)} هزینه
            </span>
          </div>
        </div>

        {/* Expenses List / Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-right text-caption">
            <thead>
              <tr className="border-b border-neutral-20/60 text-neutral-50 text-[11px]">
                <th className="py-3 px-2 font-medium">عنوان هزینه</th>
                <th className="py-3 px-2 font-medium">پرداخت‌کننده</th>
                <th className="py-3 px-2 font-medium text-center">تاریخ</th>
                <th className="py-3 px-2 font-medium text-left">مبلغ کل</th>
                <th className="py-3 px-2 font-medium text-left">سهم من</th>
                <th className="py-3 px-2 font-medium text-center w-24">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-20/60">
              {filteredExpenses.map((expense) => (
                <tr
                  key={expense.id}
                  className="hover:bg-neutral-10/40 transition-colors"
                >
                  {/* Title & Subtitle */}
                  <td className="py-3.5 px-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70">
                        <Tag className="size-4" />
                      </div>
                      <div>
                        <span className="font-bold text-neutral-80 block">
                          {expense.title}
                        </span>
                        {expense.subtitle && (
                          <span className="text-[11px] text-neutral-50 block">
                            {expense.subtitle}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Payer */}
                  <td className="py-3.5 px-2">
                    <div className="flex items-center gap-2">
                      <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-20 text-[10px] font-bold text-primary-80">
                        {expense.payer.name[0]}
                      </div>
                      <span className="text-neutral-70 font-medium">
                        {expense.payer.name}
                      </span>
                    </div>
                  </td>

                  {/* Date */}
                  <td className="py-3.5 px-2 text-center text-neutral-60 font-medium">
                    {toPersianDigits(expense.date)}
                  </td>

                  {/* Total Amount */}
                  <td className="py-3.5 px-2 text-left font-bold text-primary-80">
                    {formatNumber(expense.amount)}
                  </td>

                  {/* My Share */}
                  <td className="py-3.5 px-2 text-left">
                    <span className="rounded-lg bg-neutral-10 px-2.5 py-1 font-bold text-secondary-70">
                      {formatNumber(expense.myShare)}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-2 text-center">
                    <button
                      type="button"
                      onClick={() => onOpenExpenseDetails(expense)}
                      className="rounded-lg border border-neutral-30 bg-white px-3 py-1 text-caption font-medium text-neutral-70 hover:bg-neutral-10 hover:text-neutral-90 transition-colors cursor-pointer"
                    >
                      جزئیات
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-neutral-20/60 mt-4 text-caption text-neutral-50">
          <span>
            نمایش ۱ تا {toPersianDigits(filteredExpenses.length)} از{' '}
            {toPersianDigits(totalCount ?? filteredExpenses.length)} هزینه
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className="flex size-8 items-center justify-center rounded-lg border border-neutral-20 text-neutral-60 hover:bg-neutral-10 disabled:opacity-40"
              disabled
            >
              <ChevronsRight className="size-4" />
            </button>
            <button
              type="button"
              className="flex size-8 items-center justify-center rounded-lg border border-neutral-20 text-neutral-60 hover:bg-neutral-10 disabled:opacity-40"
              disabled
            >
              <ChevronRight className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              className={`flex size-8 items-center justify-center rounded-lg font-bold text-caption ${
                currentPage === 1
                  ? 'bg-secondary-70 text-white'
                  : 'border border-neutral-20 text-neutral-70 hover:bg-neutral-10'
              }`}
            >
              ۱
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(2)}
              className={`flex size-8 items-center justify-center rounded-lg font-bold text-caption ${
                currentPage === 2
                  ? 'bg-secondary-70 text-white'
                  : 'border border-neutral-20 text-neutral-70 hover:bg-neutral-10'
              }`}
            >
              ۲
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(3)}
              className={`flex size-8 items-center justify-center rounded-lg font-bold text-caption ${
                currentPage === 3
                  ? 'bg-secondary-70 text-white'
                  : 'border border-neutral-20 text-neutral-70 hover:bg-neutral-10'
              }`}
            >
              ۳
            </button>

            <button
              type="button"
              className="flex size-8 items-center justify-center rounded-lg border border-neutral-20 text-neutral-60 hover:bg-neutral-10"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              className="flex size-8 items-center justify-center rounded-lg border border-neutral-20 text-neutral-60 hover:bg-neutral-10"
            >
              <ChevronsLeft className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
