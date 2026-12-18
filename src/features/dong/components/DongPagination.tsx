import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { toPersianDigits } from '@/utils/format';

interface DongPaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  totalLabelCount?: number;
  itemLabel?: string;
  size?: 'sm' | 'md';
  onPageChange: (page: number) => void;
}

/**
 * Shared RTL pagination bar for Dong expenses and receipts lists.
 */
export function DongPagination({
  page,
  pageSize,
  totalItems,
  size = 'md',
  onPageChange,
}: DongPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;

  const safePage = Math.min(page, totalPages);
  const isCompact = size === 'sm';

  const btnSizeClass = isCompact ? 'size-9 sm:size-8' : 'size-10 sm:size-9';
  const iconSizeClass = isCompact ? 'size-3.5' : 'size-4';
  const navBtnClass = `flex ${btnSizeClass} cursor-pointer items-center justify-center rounded-lg border border-neutral-20 text-neutral-70 transition-colors hover:bg-neutral-10 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40`;

  return (
    <div
      className={
        isCompact
          ? 'mt-4 flex items-center justify-center border-t border-neutral-20/70 pt-3.5 text-[11px] text-neutral-60'
          : 'mt-4 flex items-center justify-center border-t border-neutral-20/70 pt-4 text-caption text-neutral-60'
      }
    >
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(1)}
          aria-label="صفحه اول"
          className={navBtnClass}
        >
          <ChevronsRight className={iconSizeClass} />
        </button>
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="صفحه قبل"
          className={navBtnClass}
        >
          <ChevronRight className={iconSizeClass} />
        </button>

        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
          <button
            key={p}
            type="button"
            aria-current={p === safePage ? 'page' : undefined}
            onClick={() => onPageChange(p)}
            className={`flex ${btnSizeClass} cursor-pointer items-center justify-center rounded-lg font-bold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
              isCompact ? 'px-2 text-center' : 'text-caption'
            } ${
              p === safePage
                ? 'bg-secondary-70 text-white shadow-2xs'
                : 'border border-neutral-20 text-neutral-70 hover:bg-neutral-10'
            }`}
          >
            {toPersianDigits(p)}
          </button>
        ))}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="صفحه بعد"
          className={navBtnClass}
        >
          <ChevronLeft className={iconSizeClass} />
        </button>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(totalPages)}
          aria-label="صفحه آخر"
          className={navBtnClass}
        >
          <ChevronsLeft className={iconSizeClass} />
        </button>
      </div>
    </div>
  );
}
