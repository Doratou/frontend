import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Popover } from '@base-ui/react/popover';
import { SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { jalaliParts } from '@/lib/persian-date';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { CloseButton, SheetContent } from './admin-users-ui';
import {
  ADMIN_USERS_QUERY_KEY,
  DEFAULT_FILTERS,
  getAdminUsers,
  type AdminUserFilters,
} from '../api/admin-users-api';

type FilterKey = keyof AdminUserFilters;

const year = jalaliParts(new Date()).year;

const GROUPS: { key: FilterKey; title: string; options: [string, string][] }[] =
  [
    {
      key: 'status',
      title: 'وضعیت',
      options: [
        ['INACTIVE', 'مسدود'],
        ['ACTIVE', 'فعال'],
        ['ALL', 'همه'],
      ],
    },
    {
      key: 'method',
      title: 'روش ثبت‌نام',
      options: [
        ['EMAIL', 'ایمیل'],
        ['PHONE', 'موبایل'],
        ['ALL', 'همه'],
      ],
    },
    {
      key: 'premium',
      title: 'اکیپ پریمیوم',
      options: [
        ['false', 'ندارد'],
        ['true', 'دارد'],
        ['ALL', 'همه'],
      ],
    },
    {
      key: 'wallet',
      title: 'موجودی توکن',
      options: [
        ['HIGH', 'بیشتر از ۵۰'],
        ['LOW', '۱ تا ۵۰'],
        ['ZERO', 'صفر'],
        ['ALL', 'همه'],
      ],
    },
    {
      key: 'joined',
      title: 'تاریخ عضویت',
      options: [
        ['LAST_YEAR', toPersianDigits(year - 1)],
        ['THIS_YEAR', toPersianDigits(year)],
        ['LAST_30_DAYS', '۳۰ روز اخیر'],
        ['ALL', 'همه'],
      ],
    },
  ];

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
  // A one-row request is enough to read the total for the apply button.
  const params = {
    page: 1,
    limit: 1,
    search,
    sort: 'NEWEST' as const,
    filters: draft,
  };
  const preview = useQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, 'preview', params],
    queryFn: ({ signal }) => getAdminUsers(params, signal),
    enabled: open,
    retry: false,
  });
  const count = preview.data?.pagination.total;
  const activeCount = GROUPS.filter(({ key }) => filters[key] !== 'ALL').length;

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
      <SlidersHorizontal className="size-4" aria-hidden="true" />
      فیلتر
      {activeCount > 0 && (
        <span className="grid size-5 place-items-center rounded-full bg-primary-70 text-caption text-white">
          {formatNumber(activeCount)}
        </span>
      )}
    </>
  );

  const clearButton = (
    <Button variant="link" onClick={() => setDraft(DEFAULT_FILTERS)}>
      پاک کردن همه
    </Button>
  );
  const body = (
    <>
      {GROUPS.map(({ key, title, options }) => (
        <fieldset key={key} className="mt-3">
          <legend className="mb-2 text-sm font-bold text-primary-80">
            {title}
          </legend>
          <div className="flex flex-wrap gap-2 max-md:flex-row-reverse max-md:justify-end">
            {options.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={draft[key] === value}
                onClick={() => setDraft((prev) => ({ ...prev, [key]: value }))}
                className={cn(
                  'h-10 cursor-pointer rounded-xl border px-3.5 text-xs font-semibold',
                  draft[key] === value
                    ? 'border-primary-70 bg-primary-70 text-white'
                    : 'border-primary-20 text-primary-80',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="mt-4 flex gap-2">
        <Button
          size="lg"
          className="flex-1"
          onClick={() => {
            onChange(draft);
            setOpen(false);
          }}
        >
          {count === undefined
            ? 'اعمال فیلتر'
            : `نمایش ${formatNumber(count)} نتیجه`}
        </Button>
        <Button size="lg" variant="outline" onClick={() => setOpen(false)}>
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
            header={
              <div className="flex items-center gap-3 px-4 pb-1">
                <DialogTitle className="text-heading-5 text-primary-80">
                  فیلتر کاربران
                </DialogTitle>
                {clearButton}
                <span className="ms-auto">
                  <CloseButton onClick={() => setOpen(false)} />
                </span>
              </div>
            }
          >
            <div className="min-h-0 overflow-y-auto px-4 pb-4">{body}</div>
          </SheetContent>
        </Dialog>
      </>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger className={triggerClass}>
        {triggerContent}
      </Popover.Trigger>
      <Popover.Portal>
        {/* RTL on the positioner makes "start" mean the right edge, so the
            panel aligns with the button's right side and opens leftwards. */}
        <Popover.Positioner
          dir="rtl"
          sideOffset={8}
          align="start"
          collisionPadding={12}
          className="z-50"
        >
          <Popover.Popup className="max-h-(--available-height) w-90 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-2xl border border-primary-20 bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-heading-5 text-primary-80">فیلتر کاربران</h3>
              {clearButton}
            </div>
            {body}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function AdminUsersFilterChips({ filters, onChange }: Props) {
  const active = GROUPS.filter(({ key }) => filters[key] !== 'ALL');
  if (active.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {active.map(({ key, title, options }) => (
        <Button
          key={key}
          variant="outline"
          endIcon={<X className="size-3.5" />}
          onClick={() => onChange({ ...filters, [key]: 'ALL' })}
        >
          {title}: {options.find(([value]) => value === filters[key])?.[1]}
        </Button>
      ))}
      <Button variant="link" onClick={() => onChange(DEFAULT_FILTERS)}>
        پاک کردن همه
      </Button>
    </div>
  );
}
