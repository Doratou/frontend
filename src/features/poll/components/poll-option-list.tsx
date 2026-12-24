import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getOptionPercent,
  isPollVotable,
  toggleSelection,
} from '@/features/poll/utils';
import { PollOptionBar } from './poll-option-bar';
import type { Poll } from '@/features/poll/types';

const FADE = '1.25rem';

const resizeListeners = new WeakMap<Element, () => void>();
let sharedResizeObserver: ResizeObserver | null = null;

function observeListResize(element: Element, onResize: () => void) {
  if (typeof ResizeObserver === 'undefined') return () => {};
  if (!sharedResizeObserver) {
    sharedResizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        resizeListeners.get(entry.target)?.();
      }
    });
  }
  resizeListeners.set(element, onResize);
  sharedResizeObserver.observe(element);
  onResize();
  return () => {
    resizeListeners.delete(element);
    sharedResizeObserver?.unobserve(element);
  };
}

/**
 * Options of one poll. Roughly five rows are visible; the rest scroll inside
 * the list so cards in the same grid row keep a similar height. The max height
 * (max-h-54) is a bit more than five rows on purpose, so a sixth row peeks out
 * and hints that the list scrolls.
 *
 * Active polls are votable: every row is a button with a leading ring, and the
 * chosen row shows a filled check. Closed polls are read-only.
 */
export function PollOptionList({
  poll,
  isVoting,
  onVote,
}: {
  poll: Poll;
  isVoting: boolean;
  onVote: (pollId: string, optionIds: string[]) => void;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ top: false, bottom: false });

  const updateEdges = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const top = list.scrollTop > 1;
    const bottom = list.scrollTop + list.clientHeight < list.scrollHeight - 1;
    setEdges((previous) =>
      previous.top === top && previous.bottom === bottom
        ? previous
        : { top, bottom },
    );
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    return observeListResize(list, updateEdges);
  }, [updateEdges, poll.options.length]);

  const isScrollable = edges.top || edges.bottom;
  const canVote = !useGroupAdminMode() && isPollVotable(poll);
  const isClosed = poll.status === 'closed';
  const showIndicator = canVote || poll.votedOptionIds.length > 0;
  const maxVotes = Math.max(0, ...poll.options.map((option) => option.votes));
  // Fade only the edge that still has hidden content.
  const mask = isScrollable
    ? `linear-gradient(to bottom, ${edges.top ? 'transparent' : 'black'}, black ${FADE}, black calc(100% - ${FADE}), ${edges.bottom ? 'transparent' : 'black'})`
    : undefined;

  return (
    <ul
      ref={listRef}
      onScroll={updateEdges}
      // Votable rows are focusable already; read-only lists need a stop to scroll by keyboard.
      tabIndex={isScrollable && !canVote ? 0 : undefined}
      aria-label="گزینه‌های نظرسنجی"
      aria-busy={isVoting}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      className="flex max-h-54 [scrollbar-width:thin] [scrollbar-gutter:stable] flex-col gap-1 overflow-y-auto rounded-sm pe-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {poll.options.map((option) => {
        const isSelected = poll.votedOptionIds.includes(option.id);
        return (
          <li key={option.id}>
            <PollOptionBar
              label={option.label}
              percent={getOptionPercent(option, poll.totalVoters)}
              isLeading={maxVotes > 0 && option.votes === maxVotes}
              isClosed={isClosed}
              isSelected={isSelected}
              showIndicator={showIndicator}
              multiple={poll.allowMultiple}
              // Clicking a chosen option again takes that choice back.
              onSelect={
                canVote
                  ? () => onVote(poll.id, toggleSelection(poll, option.id))
                  : undefined
              }
              disabled={isVoting}
            />
          </li>
        );
      })}
    </ul>
  );
}
