import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Popover } from '@base-ui/react/popover';
import {
  Ban,
  ChevronLeft,
  Coins,
  Crown,
  Filter,
  LayoutGrid,
  RotateCcw,
  SlidersHorizontal,
  UserCheck,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { formatPickerValue } from '@/lib/persian-date';
import { formatNumber } from '@/utils/format';
import { SheetContent } from './admin-users-ui';
import { AdminUsersDateFilter } from './AdminUsersDateFilter';
import {
  ADMIN_USERS_QUERY_KEY,
  DEFAULT_FILTERS,
  getAdminUsers,
  type AdminUserFilters,
} from '../api/admin-users-api';
import { JOINED_OPTIONS } from '../constants';

type FilterKey = 'status' | 'premium' | 'wallet';

interface Option {
  value: string;
  label: string;
  sublabel?: string;
  icon?: LucideIcon;
  iconClass?: string;
}

const GROUPS: {
  key: FilterKey;
  title: string;
  // Card groups use large tiles, the others use compact pills.
  cards?: boolean;
  options: Option[];
}[] = [
  {
    key: 'status',
    title: 'وضعیت',
    cards: true,
    options: [
      {
        value: 'ALL',
        label: 'همه کاربران',
        icon: LayoutGrid,
        iconClass: 'text-primary-60',
      },
      {
        value: 'ACTIVE',
        label: 'فعال',
        sublabel: 'حساب‌های فعال',
        icon: UserCheck,
        iconClass: 'text-success-50',
      },
      {
        value: 'INACTIVE',
        label: 'مسدود',
        sublabel: 'حساب‌های مسدود',
        icon: Ban,
        iconClass: 'text-danger-40',
      },
    ],
  },
  {
    key: 'premium',
    title: 'اکیپ پریمیوم',
    options: [
      { value: 'ALL', label: 'همه' },
      {
        value: 'true',
        label: 'دارد',
        icon: Crown,
        iconClass: 'text-amber-400',
      },
      { value: 'false', label: 'ندارد' },
    ],
  },
  {
    key: 'wallet',
    title: 'موجودی توکن',
    options: [
      { value: 'ALL', label: 'همه' },
      { value: 'ZERO', label: 'صفر', icon: Coins },
      { value: 'LOW', label: '۱ تا ۵۰', icon: Coins },
      { value: 'HIGH', label: 'بیشتر از ۵۰', icon: Coins },
    ],
  },
];

/** Label of the selected join date filter, or null when it is not set. */
function joinedLabel({ joined, joinedFrom, joinedTo }: AdminUserFilters) {
  if (joined === 'ALL') return null;
  if (joined !== 'CUSTOM')
    return JOINED_OPTIONS.find((option) => option.value === joined)?.label;
  return [
    joinedFrom && `از ${formatPickerValue('date', joinedFrom)}`,
    joinedTo && `تا ${formatPickerValue('date', joinedTo)}`,
  ]
    .filter(Boolean)
    .join(' ');
}

interface Props {
  filters: AdminUserFilters;
  onChange: (next: AdminUserFilters) => void;
}

export function AdminUsersFilter({
  filters,
  onChange,
  search,
}: Props & { search: string }) {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const debouncedDraft = useDebouncedValue(draft, 300);
  // A one-row request is enough to read the total for the apply button.
  const params = {
    page: 1,
    limit: 1,
    search,
    sort: 'NEWEST' as const,
    filters: debouncedDraft,
  };
  const preview = useQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, 'preview', params],
    queryFn: ({ signal }) => getAdminUsers(params, signal),
    enabled: open && draft === debouncedDraft,
    retry: false,
  });
  // Hide the count while the draft is ahead of the debounced request.
  const count =
    draft === debouncedDraft ? preview.data?.pagination.total : undefined;
  const activeCount =
    GROUPS.filter(({ key }) => filters[key] !== 'ALL').length +
    (filters.joined === 'ALL' ? 0 : 1);

  const handleOpenChange = (next: boolean) => {
    if (next) setDraft(filters);
    setOpen(next);
  };

  const triggerClass = cn(
    'inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-4 text-button-sm text-primary-80',
    activeCount > 0
      ? 'border-primary-70 bg-primary-10'
      : 'border-primary-20 bg-white',
  );
  const triggerContent = (
    <>
      <SlidersHorizontal
        className="size-4 text-primary-60"
        aria-hidden="true"
      />
      فیلتر
      {activeCount > 0 && (
        <span className="grid size-5 place-items-center rounded-full bg-primary-70 text-caption text-white">
          {formatNumber(activeCount)}
        </span>
      )}
    </>
  );

  const closeButton = (
    <button
      type="button"
      onClick={() => setOpen(false)}
      aria-label="بستن"
      className="flex size-6.5 cursor-pointer items-center justify-center rounded-lg text-neutral-50 transition-colors hover:bg-neutral-10 hover:text-primary-80"
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  );

  const renderHeader = (title: React.ReactNode) => (
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-primary-20/60 px-4 py-2.5">
      <div className="flex items-center gap-2">
        <Filter className="size-4 text-primary-70" aria-hidden="true" />
        {title}
        {count !== undefined && (
          <span className="inline-flex h-5 items-center rounded-full bg-neutral-10 px-2 text-[10.5px] font-semibold text-neutral-60 tabular-nums">
            {formatNumber(count)} نتیجه
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setDraft(DEFAULT_FILTERS)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-1.5 py-1 text-[11px] font-semibold text-primary-60 transition-colors hover:bg-primary-10/60 hover:text-primary-80"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>پاک کردن همه</span>
        </button>
        {/* A modal popover needs a Close part to trap focus. */}
        {isMobile ? closeButton : <Popover.Close render={closeButton} />}
      </div>
    </div>
  );

  const body = (
    <>
      <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-4 py-3">
        {GROUPS.map(({ key, title, cards, options }) => (
          <fieldset key={key} className="shrink-0">
            <legend className="mb-1.5 text-[11.5px] font-bold text-primary-80">
              {title}
            </legend>
            <div
              className={cn(
                cards ? 'grid grid-cols-3 gap-2' : 'flex flex-wrap gap-1.5',
              )}
            >
              {options.map(
                ({ value, label, sublabel, icon: Icon, iconClass }) => {
                  const isSelected = draft[key] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, [key]: value }))
                      }
                      className={cn(
                        'cursor-pointer rounded-xl border font-semibold transition-colors',
                        cards
                          ? 'flex min-w-0 flex-col items-center justify-center gap-1 px-1.5 py-2 text-center sm:h-12 sm:flex-row sm:gap-1.5 sm:px-2 sm:py-0 sm:text-start'
                          : 'inline-flex h-8 items-center gap-1 px-2.5 text-[11px]',
                        isSelected
                          ? 'border-primary-60 bg-primary-10/60 text-primary-80'
                          : 'border-neutral-20 bg-white text-neutral-70 hover:border-primary-30 hover:bg-primary-10/25',
                      )}
                    >
                      {Icon && (
                        <Icon
                          className={cn(
                            'shrink-0',
                            cards ? 'size-4' : 'size-3',
                            iconClass ??
                              (isSelected
                                ? 'text-primary-60'
                                : 'text-neutral-50'),
                          )}
                          aria-hidden="true"
                        />
                      )}
                      {cards ? (
                        <span className="flex min-w-0 flex-col leading-tight">
                          <span className="truncate text-[11.5px] font-bold text-primary-80">
                            {label}
                          </span>
                          {sublabel && (
                            <span className="hidden truncate text-[10px] font-medium text-neutral-50 sm:block">
                              {sublabel}
                            </span>
                          )}
                        </span>
                      ) : (
                        <span>{label}</span>
                      )}
                    </button>
                  );
                },
              )}
            </div>
          </fieldset>
        ))}
        <div className="shrink-0">
          <AdminUsersDateFilter draft={draft} setDraft={setDraft} />
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-primary-20/60 px-4 py-3">
        <Button
          type="button"
          size="md"
          onClick={() => {
            onChange(draft);
            setOpen(false);
          }}
          className="h-9.5 flex-1 gap-1 rounded-xl bg-primary-70 px-4 text-xs font-bold text-white hover:bg-primary-80 md:h-8.5 md:flex-none"
        >
          <span>
            {count === undefined
              ? 'اعمال فیلترها'
              : `نمایش ${formatNumber(count)} نتیجه`}
          </span>
          <ChevronLeft className="size-3.5" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() => setOpen(false)}
          className="h-9.5 rounded-xl border-neutral-20 px-4 text-xs font-semibold text-neutral-70 hover:bg-neutral-10 md:h-8.5"
        >
          انصراف
        </Button>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <>
        <button
          type="button"
          className={triggerClass}
          onClick={() => handleOpenChange(true)}
        >
          {triggerContent}
        </button>
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <SheetContent
            className="max-h-[88dvh]"
            onClose={() => setOpen(false)}
            header={renderHeader(
              <DialogTitle className="text-[13px] font-bold text-primary-80">
                فیلتر کاربران
              </DialogTitle>,
            )}
          >
            {body}
          </SheetContent>
        </Dialog>
      </>
    );
  }

  return (
    // Modal locks page scroll, the same way the sort menu does.
    <Popover.Root open={open} onOpenChange={handleOpenChange} modal>
      <Popover.Trigger className={triggerClass}>
        {triggerContent}
      </Popover.Trigger>
      <Popover.Portal>
        {/* RTL on the positioner makes "end" mean the left edge, so the
            panel aligns with the button's left side and opens rightwards. */}
        <Popover.Positioner
          dir="rtl"
          sideOffset={8}
          align="end"
          collisionPadding={12}
          // Stay below the button and scroll inside instead of moving beside it.
          collisionAvoidance={{ side: 'none', align: 'shift' }}
          className="z-50"
        >
          <Popover.Popup className="flex max-h-(--available-height) w-110 max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl border border-primary-30/80 bg-white text-foreground shadow-[0_14px_34px_-10px_rgba(35,31,94,0.18)] outline-hidden">
            {renderHeader(
              <h3 className="text-[13px] font-bold text-primary-80">
                فیلتر کاربران
              </h3>,
            )}
            {body}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function AdminUsersFilterChips({ filters, onChange }: Props) {
  const chips: { id: string; text: string; cleared: AdminUserFilters }[] =
    GROUPS.filter(({ key }) => filters[key] !== 'ALL').map(
      ({ key, title, options }) => ({
        id: key,
        text: `${title}: ${options.find(({ value }) => value === filters[key])?.label}`,
        cleared: { ...filters, [key]: 'ALL' },
      }),
    );
  const joined = joinedLabel(filters);
  if (joined) {
    chips.push({
      id: 'joined',
      text: `تاریخ عضویت: ${joined}`,
      cleared: {
        ...filters,
        joined: 'ALL',
        joinedFrom: null,
        joinedTo: null,
      },
    });
  }
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map(({ id, text, cleared }) => (
        <Button
          key={id}
          className="animate-in duration-200 fade-in-0 zoom-in-95 motion-reduce:animate-none"
          variant="outline"
          endIcon={<X className="size-3.5" />}
          onClick={() => onChange(cleared)}
        >
          {text}
        </Button>
      ))}
      <Button variant="link" onClick={() => onChange(DEFAULT_FILTERS)}>
        پاک کردن همه
      </Button>
    </div>
  );
}
