import { useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import { SlidersHorizontal } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useAdminGroups } from '../hooks/use-admin-groups';
import { AdminGroupsFilterPanel } from './AdminGroupsFilterPanel';
import type {
  AdminGroupFilters,
  AdminGroupSortOption,
  AdminGroupTab,
} from '../types';
import { countActiveFilters, requiresAdminGroupDateScan } from '../utils';

export interface AdminGroupsFilterPopoverProps {
  filters: AdminGroupFilters;
  activeTab: AdminGroupTab;
  onTabChange?: (nextTab: AdminGroupTab) => void;
  searchQuery: string;
  sort: AdminGroupSortOption;
  onApply: (next: AdminGroupFilters) => void;
}

export function AdminGroupsFilterPopover({
  filters,
  activeTab,
  onTabChange,
  searchQuery,
  sort,
  onApply,
}: AdminGroupsFilterPopoverProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<AdminGroupFilters>(filters);
  const [draftTab, setDraftTab] = useState<AdminGroupTab>(activeTab);

  const effectiveTab = isMobile ? draftTab : activeTab;
  const activeCount =
    countActiveFilters(filters) + (isMobile && activeTab !== 'ALL' ? 1 : 0);
  const debouncedDraft = useDebouncedValue(draft, 300);
  const isDraftReady = open && draft === debouncedDraft;
  const preview = useAdminGroups(
    {
      tab: effectiveTab,
      search: searchQuery,
      filters: debouncedDraft,
      sort,
      page: 1,
      limit: 1,
    },
    isDraftReady && !requiresAdminGroupDateScan(debouncedDraft),
  );
  const previewCount =
    isDraftReady && !preview.isError
      ? preview.data?.pagination.total
      : undefined;

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDraft(filters);
      setDraftTab(activeTab);
    }
    setOpen(nextOpen);
  };

  const handleApply = () => {
    onApply(draft);
    if (isMobile && onTabChange && draftTab !== activeTab) {
      onTabChange(draftTab);
    }
    setOpen(false);
  };

  if (isMobile) {
    return (
      <>
        <button
          type="button"
          onClick={() => handleOpenChange(true)}
          className={cn(
            'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-colors',
            activeCount > 0
              ? 'border-primary-60 bg-primary-10/70 text-primary-80'
              : 'border-neutral-20 bg-white text-primary-80 hover:bg-primary-10/40',
          )}
        >
          <SlidersHorizontal
            className="size-3.5 text-primary-60"
            aria-hidden="true"
          />
          <span>فیلترها</span>
          {activeCount > 0 && (
            <span className="grid size-4.5 place-items-center rounded-full bg-primary-70 text-[10px] font-bold text-white tabular-nums">
              {formatNumber(activeCount)}
            </span>
          )}
        </button>

        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogContent className="fixed inset-x-0 top-auto bottom-0 max-h-[88dvh] w-full max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-t-3xl rounded-b-none border-x-0 border-b-0 border-primary-20 bg-white p-0 shadow-[0_-12px_36px_rgba(35,31,94,0.16)]">
            <DialogTitle className="sr-only">فیلتر اکیپ‌ها</DialogTitle>
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1 w-10 rounded-full bg-primary-20" />
            </div>
            <AdminGroupsFilterPanel
              draft={draft}
              setDraft={setDraft}
              draftTab={draftTab}
              setDraftTab={setDraftTab}
              showStatusSection={Boolean(onTabChange)}
              previewCount={previewCount}
              onApply={handleApply}
              onCancel={() => setOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger
        className={cn(
          'inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border bg-white px-3 text-button-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60',
          open || activeCount > 0
            ? 'border-primary-60 bg-primary-10/60 text-primary-80'
            : 'border-primary-30 text-primary-80 hover:bg-primary-10/40',
        )}
      >
        <SlidersHorizontal
          className="size-4 text-primary-60"
          aria-hidden="true"
        />
        <span>فیلتر</span>
        {activeCount > 0 && (
          <span className="grid size-5 place-items-center rounded-full bg-primary-70 text-[11px] font-bold text-white tabular-nums">
            {formatNumber(activeCount)}
          </span>
        )}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner
          sideOffset={8}
          align="end"
          collisionPadding={12}
          className="z-50"
        >
          <Popover.Popup
            dir="rtl"
            style={{ width: 440 }}
            className="max-w-[calc(100vw-1.5rem)] rounded-2xl border border-primary-30/80 bg-white text-foreground shadow-[0_14px_34px_-10px_rgba(35,31,94,0.18)] outline-hidden"
          >
            <AdminGroupsFilterPanel
              draft={draft}
              setDraft={setDraft}
              draftTab={draftTab}
              setDraftTab={setDraftTab}
              showStatusSection={false}
              previewCount={previewCount}
              onApply={handleApply}
              onCancel={() => setOpen(false)}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
