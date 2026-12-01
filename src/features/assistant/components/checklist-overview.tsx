import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Cloud,
  Plus,
  Sparkles,
} from 'lucide-react';
import { ErrorState } from '@/components/custom/error-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { toPersianDigits } from '@/utils/format';
import { TRIP_TYPE_LABELS } from '../constants';
import type { TripSuggestion, TripSuggestionsPage } from '../types';
import { formatJalaliCreatedAt, formatJalaliShortRange } from '../utils';

interface ChecklistOverviewProps {
  data: TripSuggestionsPage | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  page: number;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onCreateNew: () => void;
  onOpenDetails: (suggestion: TripSuggestion) => void;
}

export function ChecklistOverview({
  data,
  isLoading,
  isError,
  error,
  page,
  onPageChange,
  onRetry,
  onCreateNew,
  onOpenDetails,
}: ChecklistOverviewProps) {
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const limit = data?.limit ?? 6;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const latestSuggestion = page === 1 ? items[0] : undefined;

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="flex flex-col gap-4">
      {/* Top Row: Smart Trip Suggestion Hero + Latest Suggestion */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Right Card (7 cols): Smart Trip Suggestion */}
        <section
          aria-label="پیشنهاد سفر هوشمند"
          className="flex flex-col justify-between gap-4 rounded-2xl border border-secondary-20/70 bg-secondary-10/60 p-5 lg:col-span-7 dark:border-secondary-80/50 dark:bg-secondary-80/20"
        >
          <div className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary-20/80 text-secondary-70 dark:bg-secondary-70/40 dark:text-secondary-20"
            >
              <Sparkles className="size-5" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-heading-6 text-foreground">
                پیشنهاد سفر هوشمند
              </h2>
              <p className="text-caption leading-relaxed text-neutral-60">
                مقصد، تاریخ و تعداد نفرات را وارد کنید تا همیار با هوش مصنوعی
                فهرست وسایل و آیتم‌های پیشنهادی سفر را آماده کند.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {/* <span className="rounded-full border border-neutral-20 bg-white px-3 py-1 text-label-md text-neutral-60 dark:border-border dark:bg-card">
                حداکثر ۶۰ روز سفر
              </span> */}
              <span className="rounded-full border border-warning-30/70 bg-warning-10 px-3 py-1 text-label-md text-warning-60 dark:border-warning-40/30 dark:bg-warning-60/20 dark:text-warning-20">
                پیش‌بینی هواشناسی تا ۱۴ روز آینده
              </span>
            </div>

            <Button
              type="button"
              size="lg"
              tone="secondary"
              radius="lg"
              onClick={onCreateNew}
              endIcon={<Plus />}
              className="w-full bg-secondary-70 text-white hover:bg-secondary-80 sm:w-auto [&_svg]:size-5"
            >
              درخواست جدید
            </Button>
          </div>
        </section>

        {/* Left Card (5 cols): Latest Suggestion */}
        <section
          aria-label="آخرین پیشنهاد"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-neutral-20 bg-white p-5 lg:col-span-5 dark:border-border dark:bg-card"
        >
          {isLoading && !data ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-7 w-40 rounded-lg" />
              <Skeleton className="h-5 w-full rounded-md" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
          ) : latestSuggestion ? (
            <>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="grid size-7 shrink-0 place-items-center rounded-lg bg-secondary-10 text-secondary-70 dark:bg-secondary-80/50 dark:text-secondary-30"
                    >
                      <CheckSquare className="size-4" />
                    </span>
                    <h2 className="text-paragraph-sm font-bold text-foreground">
                      آخرین پیشنهاد
                    </h2>
                  </div>
                  <span className="text-label-md text-neutral-50">
                    {formatJalaliCreatedAt(latestSuggestion.createdAt)}
                  </span>
                </div>

                <p className="line-clamp-2 text-caption text-neutral-60">
                  {latestSuggestion.summary}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-primary-20 bg-primary-10/60 px-2.5 py-0.5 text-label-md font-medium text-primary-70 dark:border-primary-70/40 dark:bg-primary-80/30 dark:text-primary-20">
                    {latestSuggestion.cityName} ·{' '}
                    {toPersianDigits(latestSuggestion.peopleCount)} نفر
                  </span>
                  <span className="rounded-full border border-secondary-20 bg-secondary-10 px-2.5 py-0.5 text-label-md font-medium text-secondary-70 dark:border-secondary-80/50 dark:bg-secondary-80/30 dark:text-secondary-30">
                    {toPersianDigits(latestSuggestion.items.length)} آیتم
                    پیشنهادی
                  </span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                tone="secondary"
                radius="lg"
                onClick={() => onOpenDetails(latestSuggestion)}
                className="w-full"
              >
                مشاهده جزئیات
              </Button>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-4 text-center">
              <span
                aria-hidden="true"
                className="mb-2 grid size-10 place-items-center rounded-xl bg-secondary-10 text-secondary-70"
              >
                <CheckSquare className="size-5" />
              </span>
              <p className="text-paragraph-sm font-bold text-foreground">
                هنوز پیشنهادی ثبت نشده
              </p>
              <p className="mt-1 text-caption text-neutral-50">
                اولین درخواست پیشنهاد سفر هوشمند خود را ثبت کنید.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Bottom Section: Trip Suggestions History Table */}
      <section
        aria-label="پیشنهادهای سفر"
        className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-4 md:p-5 dark:border-border dark:bg-card"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary-10 text-secondary-70 dark:bg-secondary-80/50 dark:text-secondary-30"
            >
              <CheckSquare className="size-4.5" />
            </span>
            <h2 className="text-heading-6 text-foreground">پیشنهادهای سفر</h2>
          </div>
          <span className="text-caption text-neutral-50">
            {toPersianDigits(total)} درخواست
          </span>
        </div>

        {isError ? (
          <ErrorState
            error={error}
            title="خطا در دریافت پیشنهادهای سفر"
            onRetry={onRetry}
          />
        ) : isLoading && !data ? (
          <div className="flex flex-col gap-2.5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-20 py-12 text-center">
            <p className="text-paragraph-sm font-bold text-foreground">
              هیچ پیشنهاد سفری وجود ندارد
            </p>
            <p className="mt-1 text-caption text-neutral-50">
              روی «درخواست جدید» کلیک کنید تا همیار لیست وسایل سفر را آماده کند.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-right">
                <thead className="hidden sm:table-header-group">
                  <tr className="rounded-lg bg-secondary-10/70 text-caption font-medium text-neutral-60 dark:bg-secondary-80/30 dark:text-neutral-30">
                    <th className="rounded-r-lg px-3 py-2.5 font-medium">
                      درخواست
                    </th>
                    <th className="px-3 py-2.5 font-medium">بازه‌ی سفر</th>
                    <th className="px-3 py-2.5 font-medium">تعداد نفرات</th>
                    <th className="rounded-l-lg px-3 py-2.5 text-left font-medium">
                      عملیات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-20/70 dark:divide-border">
                  {items.map((row) => {
                    const tripTypeLabel = row.tripType
                      ? TRIP_TYPE_LABELS[row.tripType]
                      : undefined;
                    const rangeText = formatJalaliShortRange(
                      row.startDate,
                      row.endDate,
                    );
                    const peopleText = `${toPersianDigits(row.peopleCount)} نفر`;
                    return (
                      <tr
                        key={row.id}
                        className="transition-colors hover:bg-secondary-10/25"
                      >
                        <td className="px-1 py-3 sm:px-3">
                          <div className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary-10 text-secondary-70 dark:bg-secondary-80/40 dark:text-secondary-30"
                            >
                              <Cloud className="size-4.5" />
                            </span>
                            <div className="flex min-w-0 flex-col">
                              <span className="truncate text-paragraph-sm font-bold text-foreground">
                                پیشنهاد #{toPersianDigits(row.id)} ·{' '}
                                {row.cityName}
                                {tripTypeLabel ? (
                                  <span className="mr-1.5 hidden text-caption font-normal text-neutral-50 sm:inline">
                                    ({tripTypeLabel})
                                  </span>
                                ) : null}
                              </span>
                              <span className="text-label-md text-neutral-50 sm:hidden">
                                {rangeText} · {peopleText}
                              </span>
                              <span className="hidden text-label-md text-neutral-50 sm:inline">
                                ایجاد شده {formatJalaliCreatedAt(row.createdAt)}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="hidden px-3 py-3 text-caption whitespace-nowrap text-foreground sm:table-cell">
                          {rangeText}
                        </td>
                        <td className="hidden px-3 py-3 text-caption whitespace-nowrap text-foreground sm:table-cell">
                          {peopleText}
                        </td>
                        <td className="px-1 py-3 text-left sm:px-3">
                          <Button
                            type="button"
                            variant="outline"
                            tone="secondary"
                            radius="md"
                            onClick={() => onOpenDetails(row)}
                          >
                            جزئیات
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row">
              <span className="order-2 text-caption text-neutral-50 sm:order-1">
                نمایش {toPersianDigits(startItem)} تا {toPersianDigits(endItem)}{' '}
                از {toPersianDigits(total)} درخواست
              </span>

              <div className="order-1 flex items-center gap-1.5 sm:order-2">
                <button
                  type="button"
                  aria-label="صفحه اول"
                  disabled={page <= 1}
                  onClick={() => onPageChange(1)}
                  className="grid size-8 place-items-center rounded-lg border border-neutral-20 text-neutral-60 transition-colors hover:bg-secondary-10 disabled:opacity-40"
                >
                  <ChevronsRight className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="صفحه قبلی"
                  disabled={page <= 1}
                  onClick={() => onPageChange(page - 1)}
                  className="grid size-8 place-items-center rounded-lg border border-neutral-20 text-neutral-60 transition-colors hover:bg-secondary-10 disabled:opacity-40"
                >
                  <ChevronRight className="size-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => onPageChange(pageNum)}
                      className={cn(
                        'grid size-8 place-items-center rounded-lg text-caption font-medium transition-colors',
                        pageNum === page
                          ? 'bg-primary-70 text-white'
                          : 'border border-neutral-20 text-foreground hover:bg-secondary-10',
                      )}
                    >
                      {toPersianDigits(pageNum)}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  aria-label="صفحه بعدی"
                  disabled={page >= totalPages}
                  onClick={() => onPageChange(page + 1)}
                  className="grid size-8 place-items-center rounded-lg border border-neutral-20 text-neutral-60 transition-colors hover:bg-secondary-10 disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="صفحه آخر"
                  disabled={page >= totalPages}
                  onClick={() => onPageChange(totalPages)}
                  className="grid size-8 place-items-center rounded-lg border border-neutral-20 text-neutral-60 transition-colors hover:bg-secondary-10 disabled:opacity-40"
                >
                  <ChevronsLeft className="size-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
