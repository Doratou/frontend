import { useId, useState } from 'react';
import { BarChart2, Check, Hourglass, Lock, Users } from 'lucide-react';
import { useGroupId } from '@/hooks/use-group-id';
import { useVotePoll } from '@/features/poll/hooks/use-vote-poll';
import { isPollVotable } from '@/features/poll/utils';
import { formatNumber } from '@/utils/format';
import { PollDetailsDialog } from './poll-details-dialog';
import { PollOptionList } from './poll-option-list';
import { PollVisibilityBadge } from './poll-visibility-badge';
import type { Poll } from '@/features/poll/types';

export function PollCard({ poll }: { poll: Poll }) {
  const groupId = useGroupId();
  const titleId = useId();
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const vote = useVotePoll(groupId);
  const isClosed = poll.status === 'closed';
  const canVote = isPollVotable(poll);
  const hasVoted = poll.votedOptionIds.length > 0;

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col overflow-hidden rounded-2xl border border-neutral-20/80 bg-background shadow-2xs"
    >
      <div className="flex flex-1 flex-col gap-3 p-3.5">
        <header className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {isClosed ? (
              <span className="inline-flex h-6 items-center gap-1 rounded-full bg-neutral-20/60 px-2.5 text-[11px] font-bold text-neutral-70">
                <Lock className="size-3 shrink-0" aria-hidden="true" />
                <span>بسته‌شده</span>
              </span>
            ) : hasVoted ? (
              <span className="inline-flex h-6 items-center gap-1 rounded-full border border-success-30/70 bg-success-10/75 px-2.5 text-[11px] font-bold text-success-60">
                <Check
                  className="size-3 shrink-0"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
                <span>رأی ثبت شد</span>
              </span>
            ) : canVote ? (
              <span className="inline-flex h-6 items-center gap-1 rounded-full border border-accent-30/70 bg-accent-10/80 px-2.5 text-[11px] font-bold text-accent-80">
                <Hourglass className="size-3 shrink-0" aria-hidden="true" />
                <span>منتظر رأی شما</span>
              </span>
            ) : null}

            <PollVisibilityBadge isAnonymous={poll.isAnonymous} />
          </div>

          <p className="flex shrink-0 items-center gap-1 text-caption whitespace-nowrap text-neutral-60 tabular-nums">
            <Users className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{formatNumber(poll.totalVoters)} رأی</span>
          </p>
        </header>

        <div className="flex flex-col gap-0.5">
          <h3 id={titleId} className="text-sm font-bold text-primary-80">
            {poll.title}
          </h3>
          {canVote && (
            <p className="text-[11px] text-neutral-60">
              {hasVoted
                ? poll.allowMultiple
                  ? `شما به ${formatNumber(poll.votedOptionIds.length)} گزینه رأی دادید`
                  : 'رأی شما ثبت شد'
                : poll.allowMultiple
                  ? 'یک یا چند گزینه را انتخاب کنید'
                  : 'یک گزینه را انتخاب کنید'}
            </p>
          )}
        </div>

        <PollOptionList
          poll={poll}
          isVoting={vote.isPending}
          onVote={(pollId, optionIds) => vote.mutate({ pollId, optionIds })}
        />
      </div>

      <footer className="mt-auto border-t border-neutral-20/80">
        <button
          type="button"
          onClick={() => setIsDetailsOpen(true)}
          className="flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 bg-neutral-10/30 px-3 py-2 text-xs font-bold text-primary-80 transition-colors hover:bg-primary-10/30 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
        >
          <BarChart2 className="size-4 shrink-0" aria-hidden="true" />
          <span>مشاهده نتایج و جزئیات</span>
        </button>
      </footer>

      <PollDetailsDialog
        poll={poll}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />
    </article>
  );
}
