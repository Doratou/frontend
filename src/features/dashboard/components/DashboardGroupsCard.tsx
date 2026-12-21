import {
  Children,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { Link } from 'react-router';
import { Crown, Plus, Users } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { DashboardGroupPreview, DashboardGroupStatus } from '../types';

export interface DashboardGroupsCardProps {
  children?: ReactNode;
  groups?: DashboardGroupPreview[];
  isLoading?: boolean;
  isError?: boolean;
  isEmpty?: boolean;
  onRetry?: () => void;
  onOpenGroup?: (groupId: string) => void;
  onCreateGroup: () => void;
  viewAllHref?: string;
}

const STATUS_BADGE: Record<
  DashboardGroupStatus,
  { label: string; className: string }
> = {
  ACTIVE: {
    label: 'فعال',
    className: 'bg-[#e7f8ef]/95 text-[#18864b]',
  },
  SETTLING: {
    label: 'در حال تسویه',
    className: 'bg-info-10 text-info-50',
  },
  ARCHIVED: {
    label: 'آرشیو شده',
    className: 'bg-neutral-10 text-neutral-70',
  },
};

export function DashboardGroupTile({
  group,
  onOpen,
}: {
  group: DashboardGroupPreview;
  onOpen: () => void;
}) {
  const badge = STATUS_BADGE[group.status];
  const progressPercent = group.settlementPercent ?? 100;
  const showProgress = group.settlementPercent !== null || group.isFullySettled;

  return (
    <article className="group relative flex h-full w-full flex-col rounded-[14px] border border-neutral-20/85 bg-white text-start shadow-[0_2px_10px_rgba(58,53,135,0.04)] transition-[border-color,box-shadow] duration-200 hover:border-primary-30 hover:shadow-[0_6px_16px_rgba(58,53,135,0.08)] has-[button:focus-visible]:border-primary-50 motion-reduce:transition-none">
      {/* Cover Image with top-right status badge */}
      <div className="relative h-25 w-full overflow-hidden rounded-t-[13px] bg-primary-10 sm:h-27">
        <img
          src={group.coverSrc}
          alt={group.title}
          draggable={false}
          loading="lazy"
          onError={(event) => {
            if (
              group.coverFallbackSrc &&
              event.currentTarget.src !== group.coverFallbackSrc
            ) {
              event.currentTarget.src = group.coverFallbackSrc;
            }
          }}
          className="size-full object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
        />
        <div className="absolute start-2 top-2 flex items-center gap-1.5">
          <span
            className={cn(
              'inline-flex h-5.5 items-center rounded-full px-2.5 text-[10.5px] font-bold whitespace-nowrap shadow-xs backdrop-blur-xs',
              badge.className,
            )}
          >
            {badge.label}
          </span>
          {group.isPremium && (
            <span className="inline-flex h-5.5 items-center gap-1 rounded-full bg-[#fff3d6]/95 px-2 text-[10.5px] font-bold whitespace-nowrap text-[#996300] shadow-xs backdrop-blur-xs">
              <Crown
                className="size-3 shrink-0 text-[#d0901d]"
                aria-hidden="true"
              />
              پریمیوم
            </span>
          )}
        </div>
      </div>

      {/* Card Body: RTL start (title + subtitle) | RTL end (avatars) */}
      <div className="flex flex-1 flex-col gap-2.5 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h3 className="truncate text-[14.5px] leading-5 font-bold text-primary-80 group-hover:text-primary-70">
              <button
                type="button"
                onClick={onOpen}
                className="w-full cursor-pointer truncate text-start outline-none after:absolute after:inset-0 after:z-0"
              >
                {group.title}
              </button>
            </h3>
            {group.subtitleText && (
              <p className="truncate text-[11.5px] leading-4.5 text-neutral-60">
                {group.subtitleText}
              </p>
            )}
          </div>

          {group.membersSlot && (
            <div
              className="relative z-10 shrink-0 origin-left scale-90"
              dir="ltr"
            >
              {group.membersSlot}
            </div>
          )}
        </div>

        {/* Footer: Settlement label + slim emerald progress bar */}
        <div className="mt-auto flex flex-col gap-1.5">
          <span
            className={cn(
              'truncate text-[11.5px] font-medium tabular-nums',
              group.isFullySettled
                ? 'text-success-60'
                : group.settlementPercent !== null
                  ? 'text-neutral-70'
                  : 'text-neutral-50',
            )}
          >
            {group.settlementLabel}
          </span>

          <div
            role="progressbar"
            aria-label={`وضعیت تسویه ${group.title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={showProgress ? progressPercent : 0}
            className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-20/75"
          >
            {showProgress && (
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#32c495] to-[#23a67d] transition-[width] duration-500 motion-reduce:transition-none"
                style={{
                  width: `${
                    group.isFullySettled
                      ? 100
                      : Math.min(100, Math.max(0, progressPercent))
                  }%`,
                }}
              />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function DashboardGroupsCard({
  children,
  groups,
  isLoading = false,
  isError = false,
  isEmpty,
  onRetry,
  onOpenGroup,
  onCreateGroup,
  viewAllHref = '/home/groups',
}: DashboardGroupsCardProps) {
  const showEmpty = isEmpty ?? (!children && (groups?.length ?? 0) === 0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startScrollLeft: 0,
  });
  const [isDragging, setIsDragging] = useState(false);

  const items = children ? Children.toArray(children) : [];

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const el = scrollerRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 2) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startScrollLeft: el.scrollLeft,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = event.clientX - dragRef.current.startX;
    if (!dragRef.current.moved && Math.abs(dx) > 5) {
      dragRef.current.moved = true;
      setIsDragging(true);
    }
    if (dragRef.current.moved) {
      el.scrollLeft = dragRef.current.startScrollLeft - dx;
    }
  };

  const handlePointerEnd = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (dragRef.current.moved) {
      event.preventDefault();
      event.stopPropagation();
      dragRef.current.moved = false;
    }
  };

  return (
    <section
      aria-label="اکیپ‌های من"
      className="flex flex-col gap-4 rounded-[20px] border border-primary-20/80 bg-white p-4 shadow-[0_4px_18px_rgba(58,53,135,0.05)] sm:p-5"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Users
            aria-hidden="true"
            className="size-5 shrink-0 text-primary-80"
          />
          <h2 className="truncate text-heading-5 font-bold text-primary-80">
            اکیپ‌های من
          </h2>
        </div>

        <Link
          to={viewAllHref}
          className="shrink-0 text-caption font-bold text-primary-70 transition-colors hover:text-primary-80 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60 sm:text-button-sm"
        >
          مشاهده همه
        </Link>
      </div>

      {/* Body */}
      {isLoading ? (
        <div className="flex gap-3 overflow-hidden sm:gap-3.5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex w-[76%] shrink-0 flex-col overflow-hidden rounded-[14px] border border-neutral-20/70 sm:w-[272px] lg:w-[292px]"
            >
              <Skeleton className="h-25 w-full rounded-none sm:h-27" />
              <div className="flex flex-col gap-2 p-3">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="mt-1 h-1.5 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-danger-20/60 bg-danger-10/40 px-4 py-6 text-center"
        >
          <p className="text-paragraph-sm font-medium text-danger-50">
            دریافت لیست اکیپ‌ها انجام نشد.
          </p>
          {onRetry && (
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onRetry}
              className="h-8.5 border-danger-30 text-caption font-semibold text-danger-50 hover:bg-danger-10"
            >
              تلاش دوباره
            </Button>
          )}
        </div>
      ) : showEmpty ? (
        <EmptyState
          icon={<Users className="size-6" aria-hidden="true" />}
          title="هنوز اکیپ فعالی نداری"
          description="اولین اکیپت رو بساز و دوستات رو برای سفر یا دورهمی دعوت کن."
          action={
            <Button
              type="button"
              size="md"
              radius="lg"
              onClick={onCreateGroup}
              startIcon={<Plus className="size-4" />}
              className="h-9.5 bg-primary-70 px-4 text-button-sm font-bold text-white hover:bg-primary-80"
            >
              ایجاد اکیپ جدید
            </Button>
          }
        />
      ) : (
        <div
          ref={scrollerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onClickCapture={handleClickCapture}
          className={cn(
            'flex [scrollbar-width:none] gap-3 overflow-x-auto pb-1 select-none [-ms-overflow-style:none] sm:gap-3.5 [&::-webkit-scrollbar]:hidden',
            isDragging
              ? 'cursor-grabbing snap-none'
              : 'cursor-grab snap-x snap-mandatory',
          )}
        >
          {children
            ? items.map((child, index) => (
                <div
                  key={index}
                  className="w-[76%] shrink-0 snap-start sm:w-[272px] lg:w-[292px]"
                >
                  {child}
                </div>
              ))
            : groups?.map((group) => (
                <div
                  key={group.id}
                  className="w-[76%] shrink-0 snap-start sm:w-[272px] lg:w-[292px]"
                >
                  <DashboardGroupTile
                    group={group}
                    onOpen={() => onOpenGroup?.(group.id)}
                  />
                </div>
              ))}
        </div>
      )}
    </section>
  );
}
