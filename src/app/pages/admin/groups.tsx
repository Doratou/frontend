import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { RotateCcw, Search, UsersRound, X } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import { TextField } from '@/components/custom/text-field';
import { Button } from '@/components/ui/button';
import { AdminGroupsFilterPopover } from '@/features/admin-groups/components/AdminGroupsFilterPopover';
import { AdminGroupsSortMenu } from '@/features/admin-groups/components/AdminGroupsSortMenu';
import { AdminGroupsTable } from '@/features/admin-groups/components/AdminGroupsTable';
import { ADMIN_GROUPS_MOCK } from '@/features/admin-groups/mock-data';
import {
  DEFAULT_ADMIN_GROUP_FILTERS,
  type AdminGroupFilters,
  type AdminGroupSortOption,
  type AdminGroupTab,
} from '@/features/admin-groups/types';
import {
  DATE_FILTER_OPTIONS,
  MEMBER_RANGE_OPTIONS,
  PLAN_FILTER_OPTIONS,
  filterAdminGroups,
  sortAdminGroups,
} from '@/features/admin-groups/utils';
import { formatNumber } from '@/utils/format';

const PAGE_SIZE = 8;

const STATUS_TABS: readonly { id: AdminGroupTab; label: string }[] = [
  { id: 'ALL', label: 'همه' },
  { id: 'ACTIVE', label: 'فعال' },
  { id: 'SETTLING', label: 'در حال تسویه' },
  { id: 'ARCHIVED', label: 'آرشیو شده' },
];

export function Component() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminGroupTab>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<AdminGroupFilters>(
    DEFAULT_ADMIN_GROUP_FILTERS,
  );
  const [sort, setSort] = useState<AdminGroupSortOption>('NEWEST');
  const [page, setPage] = useState(1);

  const tabCounts = useMemo(() => {
    let active = 0;
    let settling = 0;
    let archived = 0;
    for (const group of ADMIN_GROUPS_MOCK) {
      if (group.status === 'ACTIVE') active += 1;
      else if (group.status === 'SETTLING') settling += 1;
      else archived += 1;
    }
    return {
      ALL: ADMIN_GROUPS_MOCK.length,
      ACTIVE: active,
      SETTLING: settling,
      ARCHIVED: archived,
    };
  }, []);

  const filteredGroups = useMemo(
    () =>
      sortAdminGroups(
        filterAdminGroups(ADMIN_GROUPS_MOCK, activeTab, searchQuery, filters),
        sort,
      ),
    [activeTab, filters, searchQuery, sort],
  );

  const totalPages = Math.max(1, Math.ceil(filteredGroups.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedGroups = filteredGroups.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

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
  if (
    filters.dateRange !== 'ALL' &&
    (filters.dateRange !== 'CUSTOM' ||
      Boolean(filters.createdFrom) ||
      Boolean(filters.createdTo))
  ) {
    let dateLabel: string;
    if (filters.dateRange === 'CUSTOM') {
      const fromText = filters.createdFrom
        ? new Intl.DateTimeFormat('fa-IR-u-ca-persian').format(
            new Date(`${filters.createdFrom}T12:00:00Z`),
          )
        : '…';
      const toText = filters.createdTo
        ? new Intl.DateTimeFormat('fa-IR-u-ca-persian').format(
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
    setPage(1);
  };

  const tabOptions: SegmentedOption<AdminGroupTab>[] = STATUS_TABS.map(
    (tab) => ({
      id: tab.id,
      label: `${tab.label} (${formatNumber(tabCounts[tab.id])})`,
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
                مدیریت و مشاهده اکیپ‌های ثبت‌شده (داده نمایشی)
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
              placeholder="نام اکیپ یا مالک..."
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
              groups={ADMIN_GROUPS_MOCK}
              activeTab={activeTab}
              onTabChange={(nextTab) => {
                setActiveTab(nextTab);
                setPage(1);
              }}
              searchQuery={searchQuery}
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
        {paginatedGroups.length === 0 ? (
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
            groups={paginatedGroups}
            page={safePage}
            pageSize={PAGE_SIZE}
            totalCount={filteredGroups.length}
            onPageChange={setPage}
            onEnterGroup={(group) => void navigate(`/admin/groups/${group.id}`)}
          />
        )}
      </section>
    </div>
  );
}

export default Component;
