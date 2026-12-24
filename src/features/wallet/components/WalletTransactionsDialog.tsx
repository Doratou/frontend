import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  FileText,
  Gift,
  Users,
  X,
} from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { ErrorState } from '@/components/custom/error-state';
import { LoadingButton } from '@/components/custom/loading-button';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { useWalletTransactionsInfiniteQuery } from '../api/wallet-api';
import { getWalletErrorMessage } from '../api/wallet-error';
import {
  mapFilterToApiType,
  TRANSACTION_FILTER_OPTIONS,
  TRANSACTIONS_PAGE_SIZE,
} from '../constants';
import { mapWalletTransactionDto } from '../mappers';
import type {
  WalletTransaction,
  WalletTransactionFilter,
  WalletTransactionStatus,
} from '../types';

export interface WalletTransactionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function TransactionIcon({ tx }: { tx: WalletTransaction }) {
  if (tx.type === 'gift') {
    return (
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-10 text-accent-50"
      >
        <Gift className="size-5" />
      </span>
    );
  }

  if (tx.type === 'usage') {
    return (
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-danger-10 text-danger-40"
      >
        <ArrowUpRight className="size-5" />
      </span>
    );
  }

  const isFailed = tx.status === 'failed';
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-xl',
        isFailed
          ? 'bg-primary-10/80 text-neutral-50'
          : 'bg-success-10 text-success-50',
      )}
    >
      <ArrowDownLeft className="size-5" />
    </span>
  );
}

function StatusBadge({ status }: { status?: WalletTransactionStatus }) {
  if (!status) {
    return <span className="text-neutral-40">—</span>;
  }

  const isSuccess = status === 'success';
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-lg border px-2.5 py-0.5 text-caption font-semibold',
        isSuccess
          ? 'border-success-40/80 bg-success-10 text-success-60'
          : 'border-danger-30/80 bg-danger-10 text-danger-50',
      )}
    >
      {isSuccess ? 'موفق' : 'ناموفق'}
    </span>
  );
}

function TokenDeltaText({ tx }: { tx: WalletTransaction }) {
  const isPositive = tx.tokenDelta > 0;
  const isFailed = tx.status === 'failed';
  const sign = tx.tokenDelta === 0 ? '' : isPositive ? '+' : '−';
  const absFormatted = formatNumber(Math.abs(tx.tokenDelta));

  const colorClass = isFailed
    ? 'text-neutral-60'
    : isPositive
      ? 'text-success-60'
      : 'text-danger-40';

  return (
    <span className={cn('font-bold tabular-nums', colorClass)}>
      <bdi dir="ltr">{`${sign}${absFormatted}`}</bdi> توکن
    </span>
  );
}

function TransactionDescription({ tx }: { tx: WalletTransaction }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <TransactionIcon tx={tx} />
      <div className="min-w-0">
        <p className="truncate text-paragraph-sm font-bold text-primary-80">
          {tx.title}
        </p>
        {tx.groupName ? (
          <span className="mt-0.5 inline-flex items-center gap-1 rounded-full border border-primary-20 bg-primary-10/80 px-2.5 py-0.5 text-[11px] font-medium text-primary-70">
            <Users className="size-3" aria-hidden="true" />
            <span className="truncate">{tx.groupName}</span>
          </span>
        ) : tx.trackingCode ? (
          <p className="truncate text-caption text-neutral-50">
            کد پیگیری <bdi dir="ltr">{tx.trackingCode}</bdi>
          </p>
        ) : tx.subtitle ? (
          <p className="truncate text-caption text-neutral-50">{tx.subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}

export function WalletTransactionsDialog({
  open,
  onOpenChange,
}: WalletTransactionsDialogProps) {
  'use memo';

  const [filter, setFilter] = useState<WalletTransactionFilter>('all');
  const apiType = mapFilterToApiType(filter);

  const transactionsQuery = useWalletTransactionsInfiniteQuery({
    type: apiType,
    limit: TRANSACTIONS_PAGE_SIZE,
    enabled: open,
  });

  const transactions = useMemo(
    () =>
      transactionsQuery.data?.pages.flatMap((page) =>
        page.items.map(mapWalletTransactionDto),
      ) ?? [],
    [transactionsQuery.data],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl rounded-3xl bg-white p-0">
        {/* Header */}
        <header className="flex items-center justify-between gap-3 border-b border-primary-10 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-70 text-white shadow-[0_4px_12px_rgba(58,53,135,0.22)]"
            >
              <FileText className="size-5.5" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-heading-5 font-bold text-primary-80">
                تاریخچه‌ی تراکنش‌ها
              </DialogTitle>
              <DialogDescription className="text-caption text-neutral-50">
                همه‌ی خرید، مصرف و هدیه‌های توکن شما
              </DialogDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            tone="primary"
            size="icon-md"
            radius="md"
            aria-label="بستن"
            onClick={() => onOpenChange(false)}
            className="shrink-0 border-primary-10 text-primary-70 hover:bg-primary-10/60"
          >
            <X className="size-5" />
          </Button>
        </header>

        {/* Body */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="فیلتر تراکنش‌ها"
            className="grid grid-cols-4 gap-1 rounded-xl bg-primary-10/60 p-1 sm:inline-grid sm:w-fit sm:grid-flow-col sm:grid-cols-none"
          >
            {TRANSACTION_FILTER_OPTIONS.map((option) => {
              const isSelected = filter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setFilter(option.id)}
                  className={cn(
                    'cursor-pointer rounded-lg px-4 py-1.5 text-center text-caption font-medium transition-all sm:min-w-18',
                    isSelected
                      ? 'bg-white font-bold text-primary-80 shadow-[0_2px_6px_rgba(58,53,135,0.08)]'
                      : 'text-neutral-60 hover:text-primary-80',
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {transactionsQuery.isLoading ? (
            <div className="flex flex-col gap-2.5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-16 w-full rounded-2xl" />
              ))}
            </div>
          ) : transactionsQuery.isError ? (
            <div className="py-10">
              <ErrorState
                error={transactionsQuery.error}
                title="خطا در دریافت تاریخچه تراکنش‌ها"
                description={getWalletErrorMessage(transactionsQuery.error)}
                onRetry={() => void transactionsQuery.refetch()}
              />
            </div>
          ) : transactions.length === 0 ? (
            <EmptyState
              title="تراکنشی یافت نشد"
              description="در این دسته‌بندی هنوز تراکنشی ثبت نشده است."
              className="py-10"
            />
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden flex-col gap-2.5 md:flex">
                <div className="grid grid-cols-[minmax(0,2.2fr)_1.1fr_0.9fr_0.9fr_1.1fr] items-center gap-3 px-4 text-caption font-medium text-neutral-50">
                  <span>شرح تراکنش</span>
                  <span className="text-center">تاریخ و ساعت</span>
                  <span className="text-center">مقدار</span>
                  <span className="text-center">وضعیت</span>
                  <span className="text-end">مبلغ پرداختی</span>
                </div>

                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="grid grid-cols-[minmax(0,2.2fr)_1.1fr_0.9fr_0.9fr_1.1fr] items-center gap-3 rounded-2xl border border-primary-10 bg-white px-4 py-3 transition-colors hover:border-primary-20"
                  >
                    <TransactionDescription tx={tx} />

                    <div className="text-center">
                      <p className="text-caption font-semibold text-primary-80 tabular-nums">
                        {tx.dateLabel}
                      </p>
                      <p className="text-[11px] text-neutral-50 tabular-nums">
                        {tx.timeLabel}
                      </p>
                    </div>

                    <div className="text-center text-paragraph-sm">
                      <TokenDeltaText tx={tx} />
                    </div>

                    <div className="flex justify-center">
                      <StatusBadge status={tx.status} />
                    </div>

                    <div className="text-end text-paragraph-sm font-bold text-primary-80 tabular-nums">
                      {tx.paidAmountToman != null ? (
                        `${formatNumber(tx.paidAmountToman)} تومان`
                      ) : (
                        <span className="font-normal text-neutral-40">—</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Mobile Cards */}
              <div className="flex flex-col gap-2.5 md:hidden">
                {transactions.map((tx) => {
                  const isPositive = tx.tokenDelta > 0;
                  const isFailed = tx.status === 'failed';
                  const sign =
                    tx.tokenDelta === 0 ? '' : isPositive ? '+' : '−';
                  const deltaColor = isFailed
                    ? 'text-neutral-60'
                    : isPositive
                      ? 'text-success-60'
                      : 'text-danger-40';

                  return (
                    <div
                      key={tx.id}
                      className="flex flex-col gap-3 rounded-2xl border border-primary-10 bg-white p-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <TransactionDescription tx={tx} />

                        <div className="shrink-0 text-end leading-tight">
                          <p
                            className={cn(
                              'text-paragraph-md font-extrabold tabular-nums',
                              deltaColor,
                            )}
                          >
                            <bdi dir="ltr">
                              {`${sign}${formatNumber(Math.abs(tx.tokenDelta))}`}
                            </bdi>
                          </p>
                          <p className="text-[11px] text-neutral-50">توکن</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-primary-10/70 pt-2.5 text-caption">
                        <span className="text-neutral-50 tabular-nums">
                          {tx.dateLabel} · {tx.timeLabel}
                        </span>

                        <div className="flex items-center gap-2">
                          {tx.status && <StatusBadge status={tx.status} />}
                          {tx.paidAmountToman != null && (
                            <span className="font-bold text-primary-80 tabular-nums">
                              {formatNumber(tx.paidAmountToman)} تومان
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Load More */}
          {transactionsQuery.hasNextPage && (
            <div className="flex justify-center pt-1">
              <LoadingButton
                type="button"
                variant="outline"
                tone="primary"
                size="lg"
                radius="lg"
                isLoading={transactionsQuery.isFetchingNextPage}
                loadingText="در حال دریافت…"
                endIcon={<ChevronDown className="size-4" />}
                onClick={() => void transactionsQuery.fetchNextPage()}
                className="border-primary-20 bg-white px-5 text-button-sm font-semibold text-primary-80 hover:bg-primary-10/60"
              >
                نمایش تراکنش‌های بیشتر
              </LoadingButton>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
