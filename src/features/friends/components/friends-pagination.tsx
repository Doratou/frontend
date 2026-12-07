import type { ReactNode } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getPageItems } from '@/features/friends/utils';
import { cn } from '@/lib/utils';
import { formatNumber, toPersianDigits } from '@/utils/format';
import { PAGE_BUTTON_CLASS } from './friend-styles';

interface FriendsPaginationProps {
  page: number;
  pageCount: number;
  from: number;
  to: number;
  total: number;
  onPageChange: (page: number) => void;
}

function NavButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="md"
      radius="md"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn('w-8.75 px-0', PAGE_BUTTON_CLASS)}
    >
      {children}
    </Button>
  );
}

/** Mobile pagination: first, previous, compact page numbers, next, last. */
export function FriendsPagination({
  page,
  pageCount,
  from,
  to,
  total,
  onPageChange,
}: FriendsPaginationProps) {
  // Icons are drawn for LTR and mirrored, so "previous" points toward page 1.
  const iconClass = 'size-4 rtl:rotate-180';

  return (
    <nav
      aria-label="صفحه‌بندی"
      className="flex flex-col items-center gap-2 pt-1"
    >
      {pageCount > 1 && (
        <ul className="flex items-center gap-1.5">
          <li>
            <NavButton
              label="صفحه‌ی اول"
              disabled={page === 1}
              onClick={() => onPageChange(1)}
            >
              <ChevronsLeft className={iconClass} />
            </NavButton>
          </li>
          <li>
            <NavButton
              label="صفحه‌ی قبل"
              disabled={page === 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft className={iconClass} />
            </NavButton>
          </li>
          {getPageItems(page, pageCount).map((item) =>
            typeof item === 'number' ? (
              <li key={item}>
                <Button
                  type="button"
                  variant={item === page ? 'default' : 'outline'}
                  size="md"
                  radius="md"
                  aria-label={`صفحه ${toPersianDigits(item)}`}
                  aria-current={item === page ? 'page' : undefined}
                  onClick={() => onPageChange(item)}
                  className={cn(
                    'w-8.75 px-0 text-button-sm',
                    item !== page && PAGE_BUTTON_CLASS,
                  )}
                >
                  {toPersianDigits(item)}
                </Button>
              </li>
            ) : (
              <li
                key={item}
                aria-hidden="true"
                className="grid size-8.75 place-items-center text-neutral-60"
              >
                …
              </li>
            ),
          )}
          <li>
            <NavButton
              label="صفحه‌ی بعد"
              disabled={page === pageCount}
              onClick={() => onPageChange(page + 1)}
            >
              <ChevronRight className={iconClass} />
            </NavButton>
          </li>
          <li>
            <NavButton
              label="صفحه‌ی آخر"
              disabled={page === pageCount}
              onClick={() => onPageChange(pageCount)}
            >
              <ChevronsRight className={iconClass} />
            </NavButton>
          </li>
        </ul>
      )}
      <p className="text-caption text-neutral-60">
        نمایش {formatNumber(from)} تا {formatNumber(to)} از{' '}
        {formatNumber(total)} مورد
      </p>
    </nav>
  );
}
