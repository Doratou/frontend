import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FriendItem } from '../types';
import { MemberAvatar } from './MemberAvatar';

interface SelectedFriendsStripProps {
  friends: FriendItem[];
  onRemove: (friendId: string) => void;
  tone?: 'primary' | 'secondary';
  showFullName?: boolean;
}

const SCROLL_STEP_PX = 168;

export function SelectedFriendsStrip({
  friends,
  onRemove,
  tone = 'secondary',
  showFullName = true,
}: SelectedFriendsStripProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [scrollState, setScrollState] = useState({
    hasOverflow: false,
    canScrollRight: false,
    canScrollLeft: false,
  });

  const updateScrollState = useCallback(() => {
    const el = listRef.current;
    if (!el) return;

    const hasOverflow = el.scrollWidth > el.clientWidth + 2;
    if (!hasOverflow) {
      setScrollState((prev) =>
        !prev.hasOverflow && !prev.canScrollRight && !prev.canScrollLeft
          ? prev
          : { hasOverflow: false, canScrollRight: false, canScrollLeft: false },
      );
      return;
    }

    const containerRect = el.getBoundingClientRect();
    const firstRect = el.firstElementChild?.getBoundingClientRect();
    const lastRect = el.lastElementChild?.getBoundingClientRect();

    const canScrollRight = firstRect
      ? firstRect.right > containerRect.right + 2
      : false;
    const canScrollLeft = lastRect
      ? lastRect.left < containerRect.left - 2
      : false;

    setScrollState((prev) =>
      prev.hasOverflow === hasOverflow &&
      prev.canScrollRight === canScrollRight &&
      prev.canScrollLeft === canScrollLeft
        ? prev
        : { hasOverflow, canScrollRight, canScrollLeft },
    );
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const rafId = window.requestAnimationFrame(updateScrollState);
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(el);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [friends.length, updateScrollState]);

  const scrollByDirection = (deltaX: number) => {
    listRef.current?.scrollBy({ left: deltaX, behavior: 'smooth' });
  };

  const arrowBtnClass = cn(
    'grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border bg-white shadow-2xs transition-all focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-30',
    tone === 'secondary'
      ? 'border-secondary-30 text-secondary-80 hover:border-secondary-50 hover:bg-secondary-10'
      : 'border-primary-30 text-primary-70 hover:border-primary-50 hover:bg-primary-10',
  );

  return (
    <div className="flex items-center gap-1.5">
      {scrollState.hasOverflow && (
        <button
          type="button"
          onClick={() => scrollByDirection(SCROLL_STEP_PX)}
          disabled={!scrollState.canScrollRight}
          aria-label="مشاهده افراد قبلی"
          className={arrowBtnClass}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      )}

      <ul
        ref={listRef}
        onScroll={updateScrollState}
        className="flex min-w-0 flex-1 [scrollbar-width:none] flex-nowrap items-center gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden"
      >
        {friends.map((friend) => (
          <li key={friend.id} className="shrink-0">
            <button
              type="button"
              onClick={() => onRemove(friend.id)}
              aria-label={`لغو انتخاب ${friend.name}`}
              className={cn(
                'group flex h-7.5 cursor-pointer items-center gap-1.5 rounded-full border bg-white pr-1 pl-2.5 text-caption font-bold shadow-2xs transition-all active:scale-95',
                tone === 'secondary'
                  ? 'border-secondary-30 text-secondary-80 hover:border-secondary-50 hover:bg-secondary-10'
                  : 'border-primary-30 text-primary-80 hover:border-primary-50 hover:bg-primary-10/70',
              )}
            >
              <MemberAvatar
                member={{
                  id: friend.id,
                  name: friend.name,
                  avatarAttachmentId: friend.avatarAttachmentId,
                  avatarSrc: friend.avatarSrc,
                }}
                className="size-5.5 text-[11px]"
              />
              <span className="max-w-[130px] truncate whitespace-nowrap">
                {showFullName ? friend.name : friend.name.split(' ')[0]}
              </span>
              <X
                aria-hidden="true"
                className={cn(
                  'size-3.5 shrink-0 transition-colors group-hover:text-danger-50',
                  tone === 'secondary'
                    ? 'text-secondary-60'
                    : 'text-primary-60',
                )}
              />
            </button>
          </li>
        ))}
      </ul>

      {scrollState.hasOverflow && (
        <button
          type="button"
          onClick={() => scrollByDirection(-SCROLL_STEP_PX)}
          disabled={!scrollState.canScrollLeft}
          aria-label="مشاهده افراد بعدی"
          className={arrowBtnClass}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
