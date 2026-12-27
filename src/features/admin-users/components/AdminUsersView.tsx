import { Fragment, useState, type CSSProperties } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Coins,
  Search,
  User,
  Users,
} from 'lucide-react';
import {
  CloseButton,
  EmptyState,
  ErrorState,
  SheetContent,
} from './admin-users-ui';
import { FRIEND_COUNT_PILL_CLASS } from '@/features/friends/components/friend-styles';
import { TextField } from '@/components/custom/text-field';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useMediaQuery } from '@/hooks/use-media-query';
import { formatPersianLongDate } from '@/lib/persian-date';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import {
  ADMIN_USERS_QUERY_KEY,
  DEFAULT_FILTERS,
  getAdminUserAvatar,
  getAdminUsers,
  type AdminUserSort,
} from '../api/admin-users-api';
import { AdminUsersFilter, AdminUsersFilterChips } from './AdminUsersFilter';
import { AdminUserInfoDialog } from './AdminUserInfoDialog';
import { AdminUserWalletDialog } from './AdminUserWalletDialog';

const PAGE_SIZE = 10;

const SORTS: [AdminUserSort, string][] = [
  ['NEWEST', 'جدیدترین'],
  ['OLDEST', 'قدیمی‌ترین'],
  ['NAME_ASC', 'نام (الف تا ی)'],
  ['WALLET_DESC', 'بیشترین موجودی توکن'],
  ['WALLET_ASC', 'کمترین موجودی توکن'],
  ['GROUP_COUNT_DESC', 'بیشترین تعداد اکیپ'],
];

// Position in the list, read by the shared dorato-enter classes.
const enterIndex = (index: number) =>
  ({ '--enter-index': index }) as CSSProperties;

const COLUMNS = [
  'کاربر',
  'موجودی توکن',
  'تعداد اکیپ',
  'تاریخ عضویت',
  'وضعیت',
  'عملیات',
];

export function AdminUsersView() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sort, setSort] = useState<AdminUserSort>('NEWEST');
  const [page, setPage] = useState(1);
  const [infoId, setInfoId] = useState<number | null>(null);
  const [walletUser, setWalletUser] = useState<{ id: number; name: string }>();
  const pageSize = useMediaQuery('(max-width: 767px)') ? 5 : PAGE_SIZE;
  const search = useDebouncedValue(query.trim(), 300);
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [sortOpen, setSortOpen] = useState(false);
  const sortTrigger =
    'inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-primary-20 bg-white px-4 text-button-sm text-primary-80 max-md:flex-1 max-md:justify-center';
  const sortLabel = (
    <>
      <ArrowUpDown className="size-4 text-primary-60" aria-hidden="true" />
      مرتب‌سازی: {SORTS.find(([value]) => value === sort)?.[1]}
      <ChevronDown className="size-4 text-primary-60" aria-hidden="true" />
    </>
  );

  const params = { page, limit: pageSize, search, sort, filters };
  const users = useQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, 'list', params],
    queryFn: ({ signal }) => getAdminUsers(params, signal),
    placeholderData: keepPreviousData,
    retry: false,
  });

  const items = users.data?.items ?? [];
  const total = users.data?.pagination.total ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const pages = [...new Set([1, page - 1, page, page + 1, lastPage])]
    .filter((value) => value >= 1 && value <= lastPage)
    .sort((a, b) => a - b);

  // Step back when the current page empties, e.g. after blocking its last user.
  if (users.data && !users.isPlaceholderData && page > lastPage) {
    setPage(lastPage);
  }

  const changeFilters = (next: typeof filters) => {
    setFilters(next);
    setPage(1);
  };

  return (
    <div className="flex w-full flex-col gap-3 pb-4">
      <div className="dorato-enter flex flex-wrap items-center gap-2.5">
        <TextField
          type="search"
          label="جستجو"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          containerClassName="min-w-56 flex-1 max-md:basis-full"
          iconCircle={false}
          startAdornment={<Search className="size-4" />}
        />
        <AdminUsersFilter
          filters={filters}
          onChange={changeFilters}
          search={search}
        />
        {isMobile ? (
          <>
            <button
              type="button"
              className={sortTrigger}
              onClick={() => setSortOpen(true)}
            >
              {sortLabel}
            </button>
            <Dialog open={sortOpen} onOpenChange={setSortOpen}>
              <SheetContent
                className="p-3 pt-0"
                onClose={() => setSortOpen(false)}
                header={
                  <div className="flex items-center justify-between p-2">
                    <DialogTitle className="text-heading-5 text-primary-80">
                      مرتب‌سازی بر اساس
                    </DialogTitle>
                    <CloseButton onClick={() => setSortOpen(false)} />
                  </div>
                }
              >
                {SORTS.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setSort(value);
                      setPage(1);
                      setSortOpen(false);
                    }}
                    className={cn(
                      'flex min-h-14 cursor-pointer items-center justify-between rounded-2xl px-4 text-sm text-primary-80',
                      value === sort && 'bg-primary-10 font-bold',
                    )}
                  >
                    {label}
                    {value === sort && <Check className="size-4" />}
                  </button>
                ))}
              </SheetContent>
            </Dialog>
          </>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger className={sortTrigger}>
              {sortLabel}
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-60 rounded-2xl p-1.5">
              {SORTS.map(([value, label]) => (
                <DropdownMenuItem
                  key={value}
                  onClick={() => {
                    setSort(value);
                    setPage(1);
                  }}
                  className="min-h-10 justify-between rounded-xl px-3.5 text-sm"
                >
                  {label}
                  {value === sort && <Check className="size-4" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <AdminUsersFilterChips filters={filters} onChange={changeFilters} />

      <div
        aria-busy={users.isFetching}
        className="dorato-enter md:overflow-x-auto md:rounded-3xl md:border md:border-primary-20 md:bg-white"
        style={enterIndex(2)}
      >
        {/* Same title and count pill as the friends list. */}
        <header className="flex items-center justify-between gap-3 border-primary-20 px-4 py-3 max-md:mb-3 max-md:rounded-2xl max-md:border max-md:bg-white md:border-b md:px-5">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-7 place-items-center rounded-lg bg-primary-10 text-primary-70"
            >
              <Users className="size-4" />
            </span>
            <h2 className="text-button-sm text-primary-80">فهرست کاربران</h2>
          </div>
          {!users.isError && users.data && (
            <span className={FRIEND_COUNT_PILL_CLASS}>
              {formatNumber(total)} کاربر
            </span>
          )}
        </header>
        <div
          className={cn(
            'flex flex-col gap-3 transition-opacity duration-200 md:hidden',
            users.isPlaceholderData && 'opacity-65',
          )}
        >
          {!users.isError &&
            items.map((user, index) => {
              const blocked = user.status === 'INACTIVE';
              return (
                <article
                  key={user.id}
                  className="dorato-enter flex flex-col gap-4 rounded-3xl border border-primary-20 bg-white p-4"
                  style={enterIndex(index)}
                >
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      name={user.name}
                      seed={String(user.id)}
                      size="lg"
                      {...getAdminUserAvatar(user)}
                    />
                    <h3 className="min-w-0 flex-1 truncate font-bold text-primary-80">
                      {user.name}
                    </h3>
                    <span
                      className={cn(
                        'rounded-lg border px-4 py-1 text-caption font-bold',
                        blocked
                          ? 'border-danger-40 bg-danger-10 text-danger-40'
                          : 'border-success-50 bg-success-10 text-success-50',
                      )}
                    >
                      {blocked ? 'مسدود' : 'فعال'}
                    </span>
                  </div>
                  <dl
                    className={cn(
                      'grid grid-cols-[1fr_auto] gap-y-4 rounded-2xl bg-primary-10 p-4 text-sm text-primary-80 [&_dd]:text-center',
                      blocked && 'opacity-55',
                    )}
                  >
                    <dt className="text-neutral-60">موجودی توکن</dt>
                    <dd>{formatNumber(user.wallet)} توکن</dd>
                    <dt className="text-neutral-60">تعداد اکیپ</dt>
                    <dd>{formatNumber(user.group_count)}</dd>
                    <dt className="text-neutral-60">تاریخ عضویت</dt>
                    <dd>{formatPersianLongDate(user.created_at)}</dd>
                  </dl>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="lg"
                      endIcon={<User className="size-4" />}
                      onClick={() => setInfoId(user.id)}
                    >
                      اطلاعات
                    </Button>
                    <Button
                      variant="outline"
                      tone="accent"
                      size="lg"
                      onClick={() => setWalletUser(user)}
                      endIcon={<Coins className="size-4" />}
                    >
                      مالی
                    </Button>
                  </div>
                </article>
              );
            })}
        </div>
        {/* Shrinks the actions column to its content so it sits near the edge. */}
        <table className="hidden w-full min-w-[820px] border-collapse md:table [&_tr>*:last-child]:w-px [&_tr>*:last-child]:pe-7 [&_tr>*:last-child]:whitespace-nowrap [&_th]:text-center [&_td:not(:first-child)]:text-center [&_td:last-child>div]:justify-center">
          <thead className="border-b border-primary-10 text-caption text-primary-70">
            <tr>
              {COLUMNS.map((column) => (
                <th key={column} className="px-4 py-3 text-start">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody
            className={cn(
              'divide-y divide-primary-10 text-sm text-neutral-70 transition-opacity duration-200',
              users.isPlaceholderData && 'opacity-65',
            )}
          >
            {!users.isError &&
              items.map((user, index) => {
                const blocked = user.status === 'INACTIVE';
                const dimmed = blocked ? 'opacity-55' : undefined;
                return (
                  <tr
                    key={user.id}
                    className="dorato-enter-fade transition-colors hover:bg-primary-10/30"
                    style={enterIndex(index)}
                  >
                    <td className={cn('px-4 py-2.5', dimmed)}>
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={user.name}
                          seed={String(user.id)}
                          size="lg"
                          {...getAdminUserAvatar(user)}
                        />
                        <span className="font-bold text-primary-80">
                          {user.name}
                        </span>
                      </div>
                    </td>
                    <td className={cn('px-4', dimmed)}>
                      {formatNumber(user.wallet)} توکن
                    </td>
                    <td className={cn('px-4', dimmed)}>
                      {formatNumber(user.group_count)}
                    </td>
                    <td className={cn('px-4 whitespace-nowrap', dimmed)}>
                      {formatPersianLongDate(user.created_at)}
                    </td>
                    <td className="px-4">
                      <span
                        className={cn(
                          'inline-block rounded-lg border px-4 py-1 text-caption font-bold',
                          blocked
                            ? 'border-danger-40 bg-danger-10 text-danger-40'
                            : 'border-success-50 bg-success-10 text-success-50',
                        )}
                      >
                        {blocked ? 'مسدود' : 'فعال'}
                      </span>
                    </td>
                    <td className="px-4">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setInfoId(user.id)}
                          endIcon={<User className="size-4" />}
                        >
                          اطلاعات
                        </Button>
                        <Button
                          variant="outline"
                          tone="accent"
                          onClick={() => setWalletUser(user)}
                          endIcon={<Coins className="size-4" />}
                        >
                          مالی
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>

        {users.isPending ? (
          <div role="status" className="flex flex-col gap-3 md:p-4">
            <span className="sr-only">در حال دریافت کاربران…</span>
            {Array.from({ length: pageSize }, (_, index) => (
              <Skeleton
                key={index}
                className="h-52 rounded-3xl bg-primary-20/45 md:h-14 md:rounded-xl"
              />
            ))}
          </div>
        ) : users.isError ? (
          <ErrorState
            error={users.error}
            title="بارگذاری فهرست کاربران ناموفق بود"
            onRetry={() => void users.refetch()}
            isRetrying={users.isFetching}
          />
        ) : items.length === 0 ? (
          <EmptyState
            className="md:border-0"
            icon={<Search />}
            title="کاربری پیدا نشد"
            description="هیچ کاربری با جستجو و فیلترهای فعلی مطابقت ندارد."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('');
                  changeFilters(DEFAULT_FILTERS);
                }}
              >
                پاک کردن جستجو و فیلترها
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col items-center gap-2 border-t border-primary-10 py-4">
            <div className="flex items-center gap-1 md:gap-2">
              <Button
                variant="outline"
                size="icon-md"
                aria-label="صفحه اول"
                disabled={page <= 1}
                onClick={() => setPage(1)}
              >
                <ChevronsRight className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="icon-md"
                aria-label="صفحه قبل"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronRight className="size-4" />
              </Button>
              {pages.map((value, index) => (
                <Fragment key={value}>
                  {index > 0 && value - pages[index - 1]! > 1 && (
                    <span aria-hidden="true">…</span>
                  )}
                  <Button
                    variant={value === page ? 'default' : 'outline'}
                    size="icon-md"
                    aria-current={value === page ? 'page' : undefined}
                    onClick={() => setPage(value)}
                  >
                    {formatNumber(value)}
                  </Button>
                </Fragment>
              ))}
              <Button
                variant="outline"
                size="icon-md"
                aria-label="صفحه بعد"
                disabled={page >= lastPage}
                onClick={() => setPage(page + 1)}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="icon-md"
                aria-label="صفحه آخر"
                disabled={page >= lastPage}
                onClick={() => setPage(lastPage)}
              >
                <ChevronsLeft className="size-4" />
              </Button>
            </div>
            <p className="text-caption text-neutral-60">
              نمایش {formatNumber((page - 1) * pageSize + 1)} تا{' '}
              {formatNumber((page - 1) * pageSize + items.length)} از{' '}
              {formatNumber(total)} مورد
            </p>
          </div>
        )}
      </div>

      {walletUser && (
        <AdminUserWalletDialog
          key={walletUser.id}
          user={walletUser}
          onClose={() => setWalletUser(undefined)}
        />
      )}

      {infoId !== null && (
        <AdminUserInfoDialog
          key={infoId}
          userId={infoId}
          onClose={() => setInfoId(null)}
        />
      )}
    </div>
  );
}
