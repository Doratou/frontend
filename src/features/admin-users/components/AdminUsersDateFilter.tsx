import { CalendarDays, Check } from 'lucide-react';
import { PersianDatePicker } from '@/components/custom/persian-picker';
import { cn } from '@/lib/utils';
import type { AdminUserFilters } from '../api/admin-users-api';
import { JOINED_OPTIONS } from '../constants';

function renderTrigger(
  formattedValue: string,
  open: boolean,
  placeholder: string,
) {
  return (
    <button
      type="button"
      className={cn(
        'flex h-8.5 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-white px-2.5 text-[11.5px] font-medium tabular-nums transition-colors',
        open
          ? 'border-primary-60 ring-2 ring-primary-20/60'
          : 'border-primary-20 hover:border-primary-40',
        formattedValue ? 'text-primary-80' : 'text-neutral-50',
      )}
    >
      <span dir="ltr" className="truncate">
        {formattedValue || placeholder}
      </span>
      <CalendarDays
        className="size-3.5 shrink-0 text-primary-60"
        aria-hidden="true"
      />
    </button>
  );
}

const PICKER_CLASS =
  'gap-1 [&_label]:text-[11px] [&_label]:font-semibold [&_label]:text-neutral-70';

export function AdminUsersDateFilter({
  draft,
  setDraft,
}: {
  draft: AdminUserFilters;
  setDraft: React.Dispatch<React.SetStateAction<AdminUserFilters>>;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-[11.5px] font-bold text-primary-80">
          تاریخ عضویت
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {JOINED_OPTIONS.map((option) => {
            const isSelected = draft.joined === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    joined: option.value,
                    joinedFrom: null,
                    joinedTo: null,
                  }))
                }
                className={cn(
                  'inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors',
                  isSelected
                    ? 'border-primary-70 bg-primary-70 text-white shadow-xs'
                    : 'border-neutral-20 bg-white text-neutral-70 hover:border-primary-30 hover:bg-primary-10/25',
                )}
              >
                {isSelected && (
                  <Check className="size-3 shrink-0" aria-hidden="true" />
                )}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex items-center gap-2">
        <span className="shrink-0 text-[11px] font-medium text-neutral-60">
          یا انتخاب بازه زمانی دلخواه:
        </span>
        <div className="h-px flex-1 bg-primary-20/70" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <PersianDatePicker
          label="از تاریخ"
          containerClassName={PICKER_CLASS}
          value={draft.joinedFrom}
          onValueChange={(next) =>
            setDraft((prev) => ({
              ...prev,
              joinedFrom: next,
              joined: next || prev.joinedTo ? 'CUSTOM' : 'ALL',
            }))
          }
          max={draft.joinedTo ?? undefined}
          showHolidays={false}
          renderTrigger={({ formattedValue, open }) =>
            renderTrigger(formattedValue, open, '۱۴۰۵ / ۰۱ / ۰۱')
          }
        />

        <PersianDatePicker
          label="تا تاریخ"
          containerClassName={PICKER_CLASS}
          value={draft.joinedTo}
          onValueChange={(next) =>
            setDraft((prev) => ({
              ...prev,
              joinedTo: next,
              joined: prev.joinedFrom || next ? 'CUSTOM' : 'ALL',
            }))
          }
          min={draft.joinedFrom ?? undefined}
          showHolidays={false}
          renderTrigger={({ formattedValue, open }) =>
            renderTrigger(formattedValue, open, '۱۴۰۵ / ۱۰ / ۳۰')
          }
        />
      </div>
    </div>
  );
}
