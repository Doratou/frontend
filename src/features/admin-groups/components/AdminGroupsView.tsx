import { useState } from 'react';
import { RotateCcw, Search, UsersRound, X } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import { TextField } from '@/components/custom/text-field';
import { Button } from '@/components/ui/button';
import { AdminGroupsFilterPopover } from './AdminGroupsFilterPopover';
import { AdminGroupsSortMenu } from './AdminGroupsSortMenu';
import { AdminGroupsTable } from './AdminGroupsTable';
import { useAdminGroups } from '../hooks/use-admin-groups';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { ApiError } from '@/lib/api/error';
import {
  DEFAULT_ADMIN_GROUP_FILTERS,
  type AdminGroupFilters,
  type AdminGroupSortOption,
  type AdminGroupTab,
} from '../types';
import {
  DATE_FILTER_OPTIONS,
  MEMBER_RANGE_OPTIONS,
  PLAN_FILTER_OPTIONS,
  hasAdminGroupDateFilter,
} from '../utils';
import { formatNumber } from '@/utils/format';

const PAGE_SIZE = 8;
const PERSIAN_DATE_FORMAT = new Intl.DateTimeFormat('fa-IR-u-ca-persian');

const STATUS_TABS: readonly { id: AdminGroupTab; label: string }[] = [
  { id: 'ALL', label: 'همه' },
  { id: 'ACTIVE', label: 'فعال' },
  { id: 'SETTLING', label: 'در حال تسویه' },
  { id: 'ARCHIVED', label: 'آرشیو شده' },
];

export function AdminGroupsView({
  onEnterGroup,
}: {
  onEnterGroup: (groupId: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<AdminGroupTab>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<AdminGroupFilters>(
    DEFAULT_ADMIN_GROUP_FILTERS,
  );
  const [sort, setSort] = useState<AdminGroupSortOption>('NEWEST');
  const [page, setPage] = useState(1);

  const search = useDebouncedValue(searchQuery.trim(), 300);
  const isTyping = search !== searchQuery.trim();
  const groupsQuery = useAdminGroups(
    { tab: activeTab, search, filters, sort, page, limit: PAGE_SIZE },
    !isTyping,
  );
  const { data, error } = groupsQuery;
  const tabCounts =
    data && !isTyping
      ? {
          ALL: data.counts.all,
          ACTIVE: data.counts.active,
          SETTLING: data.counts.settling,
          ARCHIVED: data.counts.closed,
        }
      : undefined;
  const lastPage = data
    ? Math.max(1, Math.ceil(data.pagination.total / data.pagination.limit))
    : 1;

  const appliedChips: { key: string; label: string; onRemove: () => void }[] =
    [];
  if (filters.plan !== 'ALL') {
    const label =
      PLAN_FILTER_OPTIONS.find((opt) => opt.value === filters.plan)?.label ??
      filters.plan;
    appliedChips.push({
      key: 'plan',
      label: `نوع: ${label}`,
      onRemove: () => {
        setFilters((prev) => ({ ...prev, plan: 'ALL' }));
        setPage(1);
      },
    });
  }
  if (filters.memberRange !== 'ALL') {
    const label =
      MEMBER_RANGE_OPTIONS.find((opt) => opt.value === filters.memberRange)
        ?.label ?? filters.memberRange;
    appliedChips.push({
      key: 'memberRange',
      label: `اعضا: ${label}`,
      onRemove: () => {
        setFilters((prev) => ({ ...prev, memberRange: 'ALL' }));
        setPage(1);
      },
    });
  }
  if (hasAdminGroupDateFilter(filters)) {
    let dateLabel: string;
    if (filters.dateRange === 'CUSTOM') {
      const fromText = filters.createdFrom
        ? PERSIAN_DATE_FORMAT.format(
            new Date(`${filters.createdFrom}T12:00:00Z`),
          )
        : '…';
      const toText = filters.createdTo
        ? PERSIAN_DATE_FORMAT.format(
            new Date(`${filters.createdTo}T12:00:00Z`),
          )
        : '…';
      dateLabel = `تاریخ ساخت: ${fromText} تا ${toText}`;
    } else {
      const label =
        DATE_FILTER_OPTIONS.find((opt) => opt.value === filters.dateRange)
          ?.label ?? filters.dateRange;
      dateLabel = `تاریخ ساخت: ${label}`;
    }
    appliedChips.push({
      key: 'dateRange',
      label: dateLabel,
      onRemove: () => {
        setFilters((prev) => ({
          ...prev,
          dateRange: 'ALL',
          createdFrom: null,
          createdTo: null,
        }));
        setPage(1);
      },
    });
  }

  const handleResetAll = () => {
    setSearchQuery('');
    setFilters(DEFAULT_ADMIN_GROUP_FILTERS);
    setActiveTab('ALL');
    setPage(1);
  };

  const tabOptions: SegmentedOption<AdminGroupTab>[] = STATUS_TABS.map(
    (tab) => ({
      id: tab.id,
      label: tabCounts
        ? `${tab.label} (${formatNumber(tabCounts[tab.id])})`
        : tab.label,
    }),
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 pb-4">
      <section className="md:rounded-3xl md:border md:border-primary-20/75 md:bg-white md:p-5 md:shadow-[0_2px_10px_-3px_rgba(35,31,94,0.06)]">
        {/* Section header matching آمار سامانه (desktop only; mobile uses HomeHeader) */}
        <header className="mb-4 hidden items-center justify-between gap-3 md:flex">
          <div className="flex items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex size-9.5 shrink-0 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70"
            >
              <UsersRound className="size-5" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-primary-80">اکیپ‌ها</h2>
              <p className="mt-0.5 text-[11px] font-medium text-neutral-50">
                مدیریت و مشاهده اکیپ‌های ثبت‌شده
              </p>
            </div>
          </div>

          <SegmentedSwitch
            options={tabOptions}
            value={activeTab}
            onChange={(next) => {
              setActiveTab(next);
              setPage(1);
            }}
            size="md"
            tone="primary"
            ariaLabel="وضعیت اکیپ‌ها"
          />
        </header>

        {/* Toolbar: Search + (Mobile horizontal chip strip / Desktop Filter + Sort) */}
        <div className="mb-3 flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between md:gap-3">
          <div className="w-full md:max-w-sm">
            <TextField
              type="search"
              label="جستجو"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setPage(1);
              }}
              placeholder="نام اکیپ، مالک یا شناسه"
              fieldSize="md"
              iconCircle={false}
              startAdornment={
                <Search className="size-4 text-primary-60" aria-hidden="true" />
              }
            />
          </div>

          <div className="flex items-center gap-2 md:shrink-0 md:gap-2.5">
            <AdminGroupsFilterPopover
              filters={filters}
              activeTab={activeTab}
              onTabChange={(nextTab) => {
                setActiveTab(nextTab);
                setPage(1);
              }}
              searchQuery={search}
              sort={sort}
              onApply={(next) => {
                setFilters(next);
                setPage(1);
              }}
            />
            <AdminGroupsSortMenu
              value={sort}
              onChange={(next) => {
                setSort(next);
                setPage(1);
              }}
            />
          </div>
        </div>

        {/* Applied filter chips */}
        {appliedChips.length > 0 && (
          <div className="mb-3.5 flex flex-wrap items-center gap-2">
            {appliedChips.map((chip) => (
              <span
                key={chip.key}
                className="inline-flex h-7.5 items-center gap-1.5 rounded-full border border-primary-30 bg-primary-10/70 px-3 text-xs font-semibold text-primary-80"
              >
                <span>{chip.label}</span>
                <button
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={`حذف فیلتر ${chip.label}`}
                  className="cursor-pointer rounded-full p-0.5 text-primary-60 transition-colors hover:bg-primary-20/70 hover:text-primary-80"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={handleResetAll}
              className="cursor-pointer px-2 text-xs font-semibold text-primary-60 hover:text-primary-80"
            >
              پاک کردن همه
            </button>
          </div>
        )}

        {/* Table or Empty State */}
        {!data && (isTyping || groupsQuery.isPending) ? (
          <p
            role="status"
            className="py-10 text-center text-sm text-neutral-60"
          >
            در حال دریافت اکیپ‌ها…
          </p>
        ) : groupsQuery.isError ? (
          <EmptyState
            icon={<UsersRound className="size-6" aria-hidden="true" />}
            title="دریافت اکیپ‌ها ناموفق بود"
            description={
              error instanceof ApiError &&
              [401, 403].includes(error.status ?? 0)
                ? 'برای مشاهده اکیپ‌ها باید با حساب ادمین وارد شوید.'
                : 'لطفاً دوباره تلاش کنید.'
            }
            action={
              <Button type="button" onClick={() => void groupsQuery.refetch()}>
                تلاش دوباره
              </Button>
            }
          />
        ) : !data ? null : page > lastPage ? (
          <EmptyState
            icon={<Search className="size-6" aria-hidden="true" />}
            title="این صفحه دیگر در دسترس نیست"
            action={
              <Button type="button" onClick={() => setPage(lastPage)}>
                رفتن به آخرین صفحه
              </Button>
            }
          />
        ) : data.items.length === 0 ? (
          <div className="rounded-2xl border border-primary-20/60 bg-primary-10/20 py-10">
            <EmptyState
              icon={<Search className="size-6" aria-hidden="true" />}
              title="اکیپی پیدا نشد"
              description="هیچ اکیپی با جستجو و فیلترهای فعلی مطابقت ندارد."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={handleResetAll}
                  startIcon={<RotateCcw className="size-4" />}
                  className="rounded-xl border-primary-40 text-primary-70"
                >
                  پاک کردن جستجو و فیلترها
                </Button>
              }
            />
          </div>
        ) : (
          <AdminGroupsTable
            groups={data.items}
            page={data.pagination.page}
            pageSize={data.pagination.limit}
            totalCount={data.pagination.total}
            onPageChange={setPage}
            onEnterGroup={(group) => onEnterGroup(group.id)}
          />
        )}
      </section>
    </div>
  );
}
