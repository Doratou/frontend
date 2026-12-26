import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Popover } from '@base-ui/react/popover';
import { SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { jalaliParts } from '@/lib/persian-date';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { CloseButton } from './admin-users-ui';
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

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(filters);
        setOpen(next);
      }}
    >
      <Popover.Trigger
        className={cn(
          'inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-4 text-button-sm text-primary-80',
          activeCount > 0
            ? 'border-primary-70 bg-primary-10'
            : 'border-primary-20 bg-white',
        )}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        فیلتر
        {activeCount > 0 && (
          <span className="grid size-5 place-items-center rounded-full bg-primary-70 text-caption text-white">
            {formatNumber(activeCount)}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Backdrop className="fixed inset-0 z-40 bg-neutral-80/50 md:hidden" />
        <Popover.Positioner
          sideOffset={8}
          align="end"
          // Important modifiers turn the popover into a bottom sheet on phones.
          className="z-50 max-md:fixed! max-md:top-auto! max-md:right-0! max-md:bottom-0! max-md:left-0! max-md:transform-none!"
        >
          <Popover.Popup
            dir="rtl"
            className="max-h-(--available-height) w-90 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-2xl border border-primary-20 bg-white p-4 shadow-xl max-md:max-h-[88dvh] max-md:w-full max-md:max-w-none max-md:rounded-t-3xl max-md:rounded-b-none max-md:before:mx-auto max-md:before:mb-3 max-md:before:block max-md:before:h-1 max-md:before:w-11 max-md:before:rounded-full max-md:before:bg-primary-20"
          >
            <div className="flex items-center gap-3">
              <h3 className="text-heading-5 text-primary-80">فیلتر کاربران</h3>
              <Button
                variant="link"
                className="md:ms-auto"
                onClick={() => setDraft(DEFAULT_FILTERS)}
              >
                پاک کردن همه
              </Button>
              <span className="ms-auto md:hidden">
                <CloseButton onClick={() => setOpen(false)} />
              </span>
            </div>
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
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, [key]: value }))
                      }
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
