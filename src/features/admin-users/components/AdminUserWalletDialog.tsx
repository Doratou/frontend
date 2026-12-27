import { useState, type CSSProperties } from 'react';
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Coins,
  Database,
  Gift,
  SlidersVertical,
  SquareCheck,
  Wallet,
} from 'lucide-react';
import { CountUp } from '@/components/custom/count-up';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { ErrorState, SegmentedSwitch } from './admin-users-ui';
import { LoadingButton } from '@/components/custom/loading-button';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPersianClock, formatPersianLongDate } from '@/lib/persian-date';
import { cn } from '@/lib/utils';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { ADMIN_USERS_QUERY_KEY } from '../api/admin-users-api';
import {
  ADJUSTMENT_REASONS,
  getWalletSummary,
  getWalletTransactions,
  type TransactionType,
  type WalletTransaction,
} from '../api/admin-user-wallet-api';
import { AdminWalletAdjustDialog } from './AdminWalletAdjustDialog';

const TABS: { id: TransactionType; label: string }[] = [
  { id: 'ALL', label: 'همه' },
  { id: 'PURCHASE', label: 'خرید' },
  { id: 'SPEND', label: 'مصرف' },
  { id: 'REWARD', label: 'هدیه' },
  { id: 'ADJUSTMENT', label: 'تعدیل ادمین' },
];

const ICONS = {
  PURCHASE: [ArrowDownLeft, 'bg-success-10 text-success-50'],
  SPEND: [ArrowUpRight, 'bg-danger-10 text-danger-50'],
  REWARD: [Gift, 'bg-accent-10 text-accent-70'],
  ADJUSTMENT: [SlidersVertical, 'bg-primary-10 text-primary-70'],
} as const;

const ROW_COLUMNS = 'md:grid-cols-[1fr_9rem_6rem_5rem_8rem]';
const HEADERS = [
  'شرح تراکنش',
  'تاریخ و ساعت',
  'مقدار',
  'وضعیت',
  'مبلغ پرداختی',
];

function describe(item: WalletTransaction) {
  const reason =
    ADJUSTMENT_REASONS[
      item.adjustment_reason as keyof typeof ADJUSTMENT_REASONS
    ];
  if (item.type === 'ADJUSTMENT') {
    return {
      title: 'تعدیل ادمین',
      subtitle: [item.adjusted_by_name, reason].filter(Boolean).join(' · '),
    };
  }
  if (item.type === 'PURCHASE') {
    return {
      title: `خرید ${formatNumber(item.token_amount)} توکن`,
      subtitle: item.tracking_code
        ? `کد پیگیری ${toPersianDigits(item.tracking_code)}`
        : '',
    };
  }
  return { title: item.description ?? '—', subtitle: item.group_title ?? '' };
}

function TransactionRow({
  item,
  highlighted,
  index,
}: {
  item: WalletTransaction;
  highlighted: boolean;
  index: number;
}) {
  const [Icon, tone] = ICONS[item.type];
  const { title, subtitle } = describe(item);
  const failed = item.status === 'FAILED';

  return (
    <li
      style={{ '--enter-index': index } as CSSProperties}
      className={cn(
        'dorato-enter flex flex-wrap items-center gap-x-3 gap-y-3 rounded-3xl border p-4 md:grid md:rounded-2xl md:p-3',
        ROW_COLUMNS,
        highlighted
          ? 'border-success-30 bg-success-10'
          : 'border-primary-20',
      )}
    >
      <div className="flex min-w-0 items-center gap-3 max-md:min-w-[calc(100%-5rem)] max-md:flex-1">
        <span className={cn('grid size-10 place-items-center rounded-xl', tone)}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-primary-80">{title}</p>
          <p className="truncate text-caption text-neutral-60">{subtitle}</p>
        </div>
      </div>
      <p className="text-caption text-neutral-60 max-md:order-5 md:text-center">
        <span className="md:block">
          {formatPersianLongDate(item.created_at)}
        </span>
        <span className="md:hidden"> · </span>
        <span className="md:block">{formatPersianClock(item.created_at)}</span>
      </p>
      <p
        className={cn(
          'text-end text-sm font-bold max-md:w-14 md:text-center',
          item.token_delta > 0 && 'text-success-50',
          item.token_delta < 0 && 'text-danger-50',
        )}
      >
        <bdi dir="ltr">
          {item.token_delta < 0 ? '−' : '+'}
          {formatNumber(Math.abs(item.token_delta))}
        </bdi>{' '}
        <span className="max-md:block max-md:font-normal max-md:text-neutral-60">
          توکن
        </span>
      </p>
      <span
        className={cn(
          'w-fit rounded-lg border px-4 py-1 text-caption font-bold max-md:order-3 max-md:me-auto md:justify-self-center',
          failed
            ? 'border-danger-40 bg-danger-10 text-danger-40'
            : 'border-success-50 bg-success-10 text-success-50',
        )}
      >
        {failed ? 'ناموفق' : 'موفق'}
      </span>
      <p
        className={cn(
          'text-sm text-neutral-70 max-md:order-4 md:text-center md:text-caption',
          item.amount_toman == null && 'max-md:hidden',
        )}
      >
        {item.amount_toman != null
          ? `${formatNumber(item.amount_toman)} تومان`
          : '—'}
      </p>
    </li>
  );
}

export function AdminUserWalletDialog({
  user,
  onClose,
}: {
  user: { id: number; name: string };
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<TransactionType>('ALL');
  const [adjusting, setAdjusting] = useState(false);
  const [added, setAdded] = useState<WalletTransaction>();

  const summary = useQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, 'summary', user.id],
    queryFn: ({ signal }) => getWalletSummary(user.id, signal),
    retry: false,
  });
  const history = useInfiniteQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, 'transactions', user.id, tab],
    queryFn: ({ pageParam, signal }) =>
      getWalletTransactions(user.id, tab, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: ({ pagination: { page, limit, total } }) =>
      page * limit < total ? page + 1 : undefined,
    retry: false,
  });

  const data = summary.data;
  const items = history.data?.pages.flatMap((page) => page.items) ?? [];
  const tokenPrice = data?.token_price_toman;
  const cards = [
    [Database, 'موجودی توکن', 'موجودی فعلی', data?.wallet, 'توکن'],
    [
      Wallet,
      'معادل تومانی',
      `هر توکن ${tokenPrice == null ? '—' : formatNumber(tokenPrice)} تومان`,
      data?.estimated_value_toman,
      'تومان',
    ],
    [
      SquareCheck,
      'مصرف‌شده',
      'مصرف در امکانات',
      data?.spent_tokens,
      'توکن',
    ],
    [
      Database,
      'مجموع خرید',
      'کل خریدهای موفق',
      data?.purchased_tokens,
      'توکن',
    ],
  ] as const;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-sm:h-dvh max-sm:max-h-dvh max-sm:w-full max-sm:max-w-none max-sm:rounded-none">
        <DialogTitleBar
          tone="primary"
          icon={<Coins className="size-6" />}
          title="مدیریت مالی"
          description={user.name}
          onClose={onClose}
        />
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
          {added && (
            <div
              role="status"
              className="dorato-enter flex items-center gap-3 rounded-2xl border border-success-30 bg-success-10 p-4 text-success-60"
            >
              <Check aria-hidden="true" className="dorato-success-pop" />
              <p className="text-sm">
                <strong className="block">تعدیل با موفقیت ثبت شد</strong>
                {formatNumber(added.token_amount)} توکن{' '}
                {added.token_delta > 0
                  ? `به موجودی ${user.name} اضافه`
                  : `از موجودی ${user.name} کم`}{' '}
                شد.
              </p>
            </div>
          )}

          {summary.isError ? (
            <ErrorState
              error={summary.error}
              onRetry={() => void summary.refetch()}
            />
          ) : (
            <div className="grid shrink-0 grid-cols-2 gap-3 md:grid-cols-4">
              {cards.map(([Icon, title, hint, amount, unit], index) => {
                const accent = index < 2;
                return (
                  <section
                    key={title}
                    style={{ '--enter-index': index } as CSSProperties}
                    className={cn(
                      'dorato-enter rounded-3xl border p-3 text-center md:rounded-2xl',
                      // Phones show purchases on the right of the second row.
                      index === 2 && 'max-md:order-last',
                      accent
                        ? 'border-accent-30 bg-accent-10 text-accent-80'
                        : 'border-primary-20 bg-primary-10 text-primary-80',
                    )}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <span
                        className={cn(
                          'grid size-9 shrink-0 place-items-center rounded-xl border bg-white md:size-10',
                          accent ? 'border-accent-30' : 'border-primary-20',
                        )}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold">{title}</h3>
                        <p className="text-caption">{hint}</p>
                      </div>
                    </div>
                    <p className="mt-3 mb-1.5 flex items-baseline justify-center gap-1">
                      <strong className="text-xl">
                        {amount == null ? '—' : <CountUp value={amount} />}
                      </strong>
                      <span className="relative top-1.5 text-caption">
                        {unit}
                      </span>
                    </p>
                  </section>
                );
              })}
            </div>
          )}

          <div className="flex flex-col gap-3 md:flex-row-reverse md:justify-between">
            <Button
              size="lg"
              disabled={!data}
              endIcon={<SlidersVertical className="size-4" />}
              onClick={() => setAdjusting(true)}
            >
              تعدیل موجودی
            </Button>
            <SegmentedSwitch
              tone="primary"
              options={TABS}
              value={tab}
              onChange={setTab}
            />
          </div>

          {history.isPending ? (
            <div role="status" className="flex flex-col gap-2">
              <span className="sr-only">در حال دریافت تراکنش‌ها…</span>
              {[0, 1, 2].map((row) => (
                <Skeleton
                  key={row}
                  className="h-28 rounded-3xl bg-primary-20/45 md:h-16 md:rounded-2xl"
                />
              ))}
            </div>
          ) : history.isError && items.length === 0 ? (
            <ErrorState
              error={history.error}
              onRetry={() => void history.refetch()}
            />
          ) : items.length === 0 ? (
            <p className="py-8 text-center text-sm text-neutral-60">
              تراکنشی ثبت نشده است.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {/* Column titles for the desktop grid; the border keeps them aligned with the rows. */}
              <li
                aria-hidden="true"
                className={cn(
                  'hidden gap-x-3 border border-transparent px-3 text-caption text-neutral-60 md:grid',
                  ROW_COLUMNS,
                )}
              >
                {HEADERS.map((header, index) => (
                  <span key={header} className={cn(index > 0 && 'text-center')}>
                    {header}
                  </span>
                ))}
              </li>
              {items.map((item, index) => (
                <TransactionRow
                  key={item.id}
                  item={item}
                  // Restart the stagger for each loaded batch.
                  index={index % 10}
                  highlighted={item.id === added?.id}
                />
              ))}
            </ul>
          )}

          {history.hasNextPage && (
            <LoadingButton
              variant="outline"
              size="lg"
              className="shrink-0 self-center"
              isLoading={history.isFetchingNextPage}
              onClick={() => void history.fetchNextPage()}
            >
              نمایش تراکنش‌های بیشتر
            </LoadingButton>
          )}
        </div>

        {adjusting && data && (
          <AdminWalletAdjustDialog
            userId={user.id}
            userName={user.name}
            balance={data.wallet}
            tokenPrice={data.token_price_toman}
            onClose={() => setAdjusting(false)}
            onSuccess={(transaction) => {
              setAdjusting(false);
              setAdded(transaction);
              setTab('ALL');
              void queryClient.invalidateQueries({
                queryKey: ADMIN_USERS_QUERY_KEY,
              });
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
