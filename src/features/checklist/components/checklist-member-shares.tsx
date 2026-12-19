import { useId, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { getMemberTone } from '@/utils/member-tone';
import {
  formatItemCount,
  formatMemberCount,
} from '@/features/checklist/format';
import { ChecklistAvatar } from './checklist-avatar';
import type {
  ChecklistItem,
  ChecklistMemberClaim,
} from '@/features/checklist/types';

interface ChecklistMemberSharesProps {
  members: ChecklistMemberClaim[];
  items: ChecklistItem[];
  viewerMemberId: string;
  claimedTotal: number;
}

export function ChecklistMemberShares({
  members,
  items,
  viewerMemberId,
  claimedTotal,
}: ChecklistMemberSharesProps) {
  const titleId = useId();
  const shouldReduceMotion = useReducedMotion();
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const mobileOrderedMembers = [...members].sort((a, b) => {
    const aIsViewer = a.memberId === viewerMemberId;
    const bIsViewer = b.memberId === viewerMemberId;
    if (aIsViewer !== bIsViewer) return aIsViewer ? -1 : 1;
    return b.claimedItemCount - a.claimedItemCount;
  });
  const selectedMember = selectedMemberId
    ? (members.find((m) => m.memberId === selectedMemberId) ?? null)
    : null;
  const selectedMemberItems = selectedMember
    ? items.filter(
        (item) =>
          item.type === 'GROUP' &&
          item.assignee?.memberId === selectedMember.memberId,
      )
    : [];

  // On desktop, the status card sets the grid row height.
  return (
    <>
      {/* Mobile Horizontal Member Shares (< sm) */}
      <section
        aria-label="سهم اعضا"
        className="flex w-full min-w-0 flex-col gap-2.5 overflow-hidden sm:hidden"
      >
        <header className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-primary-80">سهم اعضا</h2>
            <p className="mt-0.5 text-[11px] text-neutral-60">
              تعداد آیتم‌های برداشته‌شده توسط هر عضو
            </p>
          </div>
          <span className="shrink-0 text-xs font-medium whitespace-nowrap text-neutral-60">
            {formatMemberCount(members.length)}
          </span>
        </header>

        <ul
          aria-label="فهرست سهم اعضا"
          className="flex w-full min-w-0 [scrollbar-width:none] gap-2 overflow-x-auto px-0.5 py-1 [&::-webkit-scrollbar]:hidden"
        >
          {mobileOrderedMembers.map((member) => {
            const isViewer = member.memberId === viewerMemberId;
            const isSelected = selectedMember?.memberId === member.memberId;
            return (
              <li key={member.memberId} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedMemberId((prev) =>
                      prev === member.memberId ? null : member.memberId,
                    )
                  }
                  className={cn(
                    'relative flex w-23 cursor-pointer flex-col items-center gap-1.5 overflow-hidden rounded-2xl border px-2 py-2.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-ring active:scale-97',
                    isSelected
                      ? 'border-secondary-60 bg-secondary-10/35'
                      : isViewer
                        ? 'border-secondary-50/80 bg-linear-to-b from-secondary-10/55 via-background to-secondary-10/20 shadow-[0_2px_10px_rgba(0,115,103,0.1)] hover:bg-secondary-10/45'
                        : 'border-neutral-20/80 bg-background hover:bg-neutral-10/50',
                  )}
                >
                  {isViewer && !shouldReduceMotion && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ x: '-120%' }}
                      animate={{ x: '340%' }}
                      transition={{
                        duration: 1.4,
                        ease: 'easeInOut',
                        repeat: Infinity,
                        repeatDelay: 3.2,
                      }}
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-20 bg-linear-to-r from-transparent via-white/75 to-transparent"
                    />
                  )}
                  <ChecklistAvatar
                    userId={member.userId}
                    name={member.name}
                    avatarUrl={member.avatarUrl}
                    className="relative z-10 size-10"
                  />
                  <span className="relative z-10 w-full truncate text-[11px] font-bold text-primary-80">
                    {member.name}
                  </span>
                  <span
                    className={cn(
                      'relative z-10 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap tabular-nums',
                      member.claimedItemCount > 0
                        ? 'bg-secondary-70 text-white'
                        : 'bg-neutral-20/70 text-neutral-60',
                    )}
                  >
                    {member.claimedItemCount > 0
                      ? formatItemCount(member.claimedItemCount)
                      : formatNumber(0)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <AnimatePresence initial={false}>
          {selectedMember && (
            <motion.div
              key={selectedMember.memberId}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-2 rounded-2xl border border-secondary-30/80 bg-secondary-10/25 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <ChecklistAvatar
                      userId={selectedMember.userId}
                      name={selectedMember.name}
                      avatarUrl={selectedMember.avatarUrl}
                      className="size-6 shrink-0"
                    />
                    <span className="truncate text-xs font-bold text-primary-80">
                      وسایل برداشته‌شده توسط {selectedMember.name}
                    </span>
                    <span className="shrink-0 rounded-full bg-secondary-10 px-2 py-0.5 text-[10px] font-bold text-secondary-80 tabular-nums">
                      {formatItemCount(selectedMemberItems.length)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMemberId(null)}
                    aria-label="بستن فهرست وسایل عضو"
                    className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-60 transition-colors hover:bg-neutral-20/60 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>

                {selectedMemberItems.length === 0 ? (
                  <p className="py-1 text-caption text-neutral-60">
                    {selectedMember.name} هنوز آیتمی برنداشته است.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-1.5">
                    {selectedMemberItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-2 rounded-xl bg-background/90 px-2.5 py-2 text-xs font-medium text-primary-80 shadow-2xs"
                      >
                        <CheckCircle2
                          className="size-3.5 shrink-0 text-secondary-70"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 break-words">
                          {item.title}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Desktop Member Shares (>= sm) */}
      <section
        aria-labelledby={titleId}
        className="hidden flex-col gap-3 rounded-2xl border border-neutral-20 bg-background p-3 sm:flex lg:[contain:size]"
      >
        <header className="flex items-center justify-between gap-2">
          <h2
            id={titleId}
            className="flex items-center gap-2 text-heading-6 text-primary-80"
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-primary-50"
            />
            سهم هر نفر
          </h2>
          <span className="rounded-full bg-neutral-20/50 px-2 py-0.5 text-caption whitespace-nowrap text-neutral-70">
            {formatMemberCount(members.length)}
          </span>
        </header>

        <ul
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable region must be keyboard-focusable.
          tabIndex={0}
          aria-label="سهم اعضا"
          className="flex max-h-64 [scrollbar-width:thin] [scrollbar-color:var(--color-neutral-30)_transparent] flex-col gap-3 overflow-y-auto overscroll-contain pe-2.5 outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-60 lg:grid lg:max-h-none lg:min-h-0 lg:flex-1 lg:snap-y lg:snap-proximity lg:auto-rows-[minmax(max-content,25%)] lg:gap-0"
        >
          {members.map((member) => {
            const share =
              claimedTotal > 0
                ? Math.round((member.claimedItemCount / claimedTotal) * 100)
                : 0;
            return (
              <li
                key={member.memberId}
                className="flex flex-col gap-1.5 lg:snap-start lg:justify-center lg:gap-1 lg:py-1"
              >
                <div className="flex items-start gap-2">
                  <ChecklistAvatar
                    userId={member.userId}
                    name={member.name}
                    avatarUrl={member.avatarUrl}
                    className="mt-0.5 size-6 lg:mt-0"
                  />
                  {/* No truncation: a long name wraps so it is always readable in full. */}
                  <span className="min-w-0 flex-1 text-caption font-bold break-words text-primary-80">
                    {member.name}
                    {member.memberId === viewerMemberId && (
                      <span className="font-normal text-neutral-60">
                        {' '}
                        (شما)
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-caption whitespace-nowrap text-neutral-70">
                    {formatItemCount(member.claimedItemCount)}
                  </span>
                </div>
                {/* ms-8 aligns the bar with the name (avatar size-6 + gap-2). */}
                <div
                  role="progressbar"
                  aria-label={`سهم ${member.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={share}
                  className="ms-8 h-1.5 overflow-hidden rounded-full bg-neutral-20 lg:h-1"
                >
                  <div
                    className={cn(
                      'h-full rounded-full',
                      getMemberTone(member.userId),
                    )}
                    style={{ width: `${share}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
