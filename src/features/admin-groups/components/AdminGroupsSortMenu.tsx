import { useState } from 'react';
import { ArrowUpDown, Check, ChevronDown, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import type { AdminGroupSortOption } from '../types';
import { SORT_OPTIONS } from '../utils';

export interface AdminGroupsSortMenuProps {
  value: AdminGroupSortOption;
  onChange: (next: AdminGroupSortOption) => void;
}

export function AdminGroupsSortMenu({
  value,
  onChange,
}: AdminGroupsSortMenuProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [sheetOpen, setSheetOpen] = useState(false);

  const selectedLabel =
    SORT_OPTIONS.find((option) => option.value === value)?.label ?? 'جدیدترین';

  if (isMobile) {
    return (
      <>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-label="مرتب‌سازی اکیپ‌ها"
          className={cn(
            'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-colors',
            value !== 'NEWEST'
              ? 'border-primary-60 bg-primary-10/70 text-primary-80'
              : 'border-neutral-20 bg-white text-primary-80 hover:bg-primary-10/40',
          )}
        >
          <ArrowUpDown
            className="size-3.5 shrink-0 text-primary-60"
            aria-hidden="true"
          />
          <span>مرتب‌سازی</span>
        </button>

        <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
          <DialogContent className="fixed inset-x-0 top-auto bottom-0 w-full max-w-none translate-x-0 translate-y-0 rounded-t-3xl rounded-b-none border-x-0 border-b-0 border-primary-20 bg-white p-0 shadow-[0_-12px_36px_rgba(35,31,94,0.16)]">
            <DialogTitle className="sr-only">مرتب‌سازی بر اساس</DialogTitle>
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1 w-10 rounded-full bg-primary-20" />
            </div>

            <div className="flex items-center justify-between border-b border-primary-20/60 px-4 py-2.5">
              <h3 className="text-sm font-bold text-primary-80">
                مرتب‌سازی بر اساس
              </h3>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="بستن"
                className="flex size-7.5 cursor-pointer items-center justify-center rounded-lg border border-primary-20 text-primary-70 hover:bg-primary-10/60"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-1 p-3 pb-5">
              {SORT_OPTIONS.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setSheetOpen(false);
                    }}
                    className={cn(
                      'flex h-11 w-full cursor-pointer items-center justify-between rounded-xl px-3.5 text-sm transition-colors',
                      isSelected
                        ? 'bg-primary-10 font-bold text-primary-80'
                        : 'font-medium text-neutral-70 hover:bg-neutral-10',
                    )}
                  >
                    <span>{option.label}</span>
                    {isSelected && (
                      <Check
                        className="size-4 text-primary-70"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="مرتب‌سازی اکیپ‌ها"
        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-primary-30 bg-white px-3 text-button-sm text-primary-70 shadow-2xs transition-colors hover:bg-primary-10/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60"
      >
        <ArrowUpDown
          className="size-4 shrink-0 text-primary-60"
          aria-hidden="true"
        />
        <span className="whitespace-nowrap">
          <span className="text-neutral-60">مرتب‌سازی: </span>
          <strong className="font-bold text-primary-80">{selectedLabel}</strong>
        </span>
        <ChevronDown
          className="size-4 shrink-0 text-neutral-50"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56 rounded-2xl border-primary-30/80 p-1.5 shadow-xl">
        {SORT_OPTIONS.map((option) => {
          const isSelected = option.value === value;
          return (
            <DropdownMenuItem
              key={option.value}
              onClick={() => onChange(option.value)}
              className={
                isSelected
                  ? 'min-h-10 justify-between rounded-xl bg-primary-10 px-3.5 py-2 text-sm font-bold text-primary-80'
                  : 'min-h-10 justify-between rounded-xl px-3.5 py-2 text-sm font-medium text-neutral-70'
              }
            >
              <span>{option.label}</span>
              {isSelected ? (
                <Check
                  className="size-4 shrink-0 text-primary-70"
                  aria-hidden="true"
                />
              ) : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
