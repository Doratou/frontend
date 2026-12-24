import {
  useId,
  useMemo,
  useState,
  type PointerEventHandler,
  type ReactNode,
  type Ref,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import {
  BarChart2,
  CalendarCheck,
  CheckSquare,
  ChevronLeft,
  Trash2,
  Undo2,
  Users,
  X,
} from 'lucide-react';
import emptyWheelImg from '@/assets/lottery/empty-wheel.jpg';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Button } from '@/components/ui/button';
import { pollVotersQueryOptions } from '@/features/poll/api/get-poll-voters';
import { formatPollPeriod } from '@/features/poll/format';
import { useContext } from 'react';
import { useGroupAdminMode, GroupAdminModeration } from '@/hooks/use-group-admin-mode';
import { useGroupId } from '@/hooks/use-group-id';
import { useAttachmentUrl } from '@/hooks/use-attachment-url';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { useIsPollOwner } from '@/features/poll/hooks/use-is-poll-owner';
import {
  useClosePoll,
  useDeletePoll,
} from '@/features/poll/hooks/use-manage-poll';
import { useVotePoll } from '@/features/poll/hooks/use-vote-poll';
import {
  pollToLotteryDraft,
  type PollLotteryState,
} from '@/features/poll/to-lottery';
import {
  getOptionPercent,
  isPollVotable,
  toggleSelection,
} from '@/features/poll/utils';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { PollDialogHeader } from './poll-dialog-header';
import { PollOptionBar } from './poll-option-bar';
import { PollVisibilityBadge } from './poll-visibility-badge';
import type { Poll, PollOption, PollVoter } from '@/features/poll/types';

const badgeTones = {
  info: 'border-info-40/60 bg-info-10 text-info-50',
  neutral: 'border-neutral-30 bg-neutral-10/60 text-neutral-70',
} as const;

function MetaBadge({
  tone,
  children,
}: {
  tone: keyof typeof badgeTones;
  children: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full border px-2.5 text-[11px] font-medium',
        badgeTones[tone],
      )}
    >
      {children}
    </span>
  );
}

function StackedVoterAvatar({
  voter,
  cachedAvatarUrl,
}: {
  voter: PollVoter;
  cachedAvatarUrl?: string;
}) {
  const { data: resolvedUrl } = useAttachmentUrl(
    cachedAvatarUrl ? null : voter.avatarAttachmentId,
  );
  const fallbackUrl = voter.avatarAttachmentId
    ? getAttachmentDownloadUrl(voter.avatarAttachmentId)
    : undefined;

  return (
    <UserAvatar
      name={voter.name}
      avatarUrl={cachedAvatarUrl ?? resolvedUrl}
      fallbackAvatarUrl={fallbackUrl}
      size="md"
      className="size-8 shrink-0 bg-primary-50 text-[11px] text-white ring-2 ring-white"
    />
  );
}

function ActionRow({
  leading,
  title,
  description,
  badge,
  onClick,
}: {
  leading: ReactNode;
  title: string;
  description: string;
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-neutral-20/80 bg-white p-3 text-start outline-hidden transition-colors hover:bg-neutral-10/60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <span className="shrink-0">{leading}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-neutral-90 text-[13px] font-bold">{title}</span>
        <span className="text-[11px] leading-4 text-neutral-60">
          {description}
        </span>
      </span>
      {badge && (
        <span className="shrink-0 rounded-full bg-accent-10 px-2 py-0.5 text-[11px] font-semibold text-accent-70">
          {badge}
        </span>
      )}
      <ChevronLeft
        className="size-4.5 shrink-0 text-neutral-50"
        aria-hidden="true"
      />
    </button>
  );
}

interface ChoiceRowProps {
  option: PollOption;
  poll: Poll;
  maxVotes: number;
  isBusy: boolean;
  /** Saves the whole selection; an empty list withdraws every vote. */
  onVote: (optionIds: string[]) => void;
}

// The same option row as on the poll card (results included), wrapped in the bordered
// box from the design. Clicking the chosen option again takes the vote back.
function ChoiceRow({ option, poll, maxVotes, isBusy, onVote }: ChoiceRowProps) {
  const admin = useGroupAdminMode();
  const isVotable = !admin && isPollVotable(poll);
  const hasVoted = !admin && poll.votedOptionIds.length > 0;
  const isSelected = hasVoted && poll.votedOptionIds.includes(option.id);

  return (
    <div
      className={cn(
        'rounded-lg border bg-background p-1 transition-colors motion-reduce:transition-none',
        isSelected ? 'border-primary-60' : 'border-neutral-20',
      )}
    >
      <PollOptionBar
        label={option.label}
        percent={getOptionPercent(option, poll.totalVoters)}
        isLeading={maxVotes > 0 && option.votes === maxVotes}
        isClosed={poll.status === 'closed'}
        isSelected={isSelected}
        showIndicator={isVotable || hasVoted}
        multiple={poll.allowMultiple}
        onSelect={
          isVotable ? () => onVote(toggleSelection(poll, option.id)) : undefined
        }
        disabled={isBusy}
      />
    </div>
  );
}

interface PollDetailsViewProps {
  poll: Poll;
  onClose: () => void;
  onShowVoters: () => void;
  headerRef?: Ref<HTMLDivElement>;
  dragHandlers?: { onPointerDown: PointerEventHandler<HTMLElement> };
}

export function PollDetailsView({
  poll,
  onClose,
  onShowVoters,
  headerRef,
  dragHandlers,
}: PollDetailsViewProps) {
  'use memo';

  const questionId = useId();
  const groupId = useGroupId();
  const admin = useGroupAdminMode();
  const canModerate = useContext(GroupAdminModeration);
  const isOwner = useIsPollOwner(poll.createdByMemberId);
  const navigate = useNavigate();
  const vote = useVotePoll(groupId);
  const closePoll = useClosePoll(groupId);
  const deletePoll = useDeletePoll(groupId);
  const [confirming, setConfirming] = useState<'close' | 'delete' | null>(null);

  const shouldLoadVoters = !poll.isAnonymous && poll.totalVoters > 0;
  const { members: groupMembers } = useGroupMembersCache(groupId);
  const { data: votersGroups } = useQuery({
    ...pollVotersQueryOptions(groupId, poll.id, admin),
    enabled: shouldLoadVoters,
  });

  const avatarByAttachmentId = useMemo(() => {
    const map = new Map<string, string>();
    for (const member of groupMembers) {
      if (member.avatarAttachmentId && member.avatarUrl) {
        map.set(member.avatarAttachmentId, member.avatarUrl);
      }
    }
    return map;
  }, [groupMembers]);

  const uniqueVoters = useMemo(() => {
    if (!votersGroups) return [];
    const seen = new Set<string>();
    const list: PollVoter[] = [];
    for (const group of votersGroups) {
      for (const voter of group.voters) {
        const key = voter.id;
        if (seen.has(key)) continue;
        seen.add(key);
        list.push(voter);
        if (list.length >= 3) return list;
      }
    }
    return list;
  }, [votersGroups]);

  const isActive = poll.status === 'active';
  const isVotable = !admin && isPollVotable(poll);
  const canConvert = isOwner && isVotable;
  const hasVoted = !admin && poll.votedOptionIds.length > 0;
  const maxVotes = Math.max(0, ...poll.options.map((option) => option.votes));
  const subtitle = admin ? undefined : !isActive
    ? 'این نظرسنجی پایان یافته است'
    : poll.isFrozen
      ? 'گروه غیرفعال است و امکان تغییر رأی وجود ندارد'
      : hasVoted
        ? 'رأی شما ثبت شده است'
        : poll.allowMultiple
          ? 'روی یک یا چند گزینه کلیک کنید و رأی خود را ثبت کنید'
          : 'روی گزینه مدنظر خود کلیک کنید و رأی خود را ثبت کنید';

  // The lottery page opens its create dialog prefilled from this poll. The poll is
  // closed there, once the lottery has actually been created.
  const convertToLottery = () => {
    const state: PollLotteryState = {
      pollId: poll.id,
      draft: pollToLotteryDraft(poll),
    };
    onClose();
    void navigate(`/group/${encodeURIComponent(groupId)}/lottery`, { state });
  };

  return (
    <>
      <PollDialogHeader
        headerRef={headerRef}
        dragHandlers={dragHandlers}
        icon={<BarChart2 className="size-6" />}
        title="جزئیات نظرسنجی"
        description={subtitle}
        action={
          <Button
            type="button"
            variant="outline"
            size="icon-md"
            radius="md"
            aria-label="بستن"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={onClose}
            className="relative z-10 size-10 shrink-0 touch-manipulation rounded-lg border-neutral-20 bg-white text-neutral-70 after:absolute after:-inset-2 after:content-[''] hover:bg-neutral-10"
          >
            <X className="size-5" />
          </Button>
        }
      />

      <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-neutral-60">
          <span className="flex items-center gap-1.5 tabular-nums">
            <Users className="size-4 text-neutral-50" aria-hidden="true" />
            {formatNumber(poll.totalVoters)} رأی
          </span>
          <span className="flex items-center gap-1.5 tabular-nums">
            <CalendarCheck
              className="size-4 text-neutral-50"
              aria-hidden="true"
            />
            <span className="sr-only">
              {isActive ? 'تاریخ ایجاد:' : 'از ایجاد تا پایان:'}
            </span>
            {formatPollPeriod(poll.createdAt, poll.closedAt)}
          </span>
          <span className="ms-auto flex flex-wrap items-center gap-1.5">
            <PollVisibilityBadge isAnonymous={poll.isAnonymous} />
            {poll.allowMultiple && (
              <MetaBadge tone="neutral">چندگزینه‌ای</MetaBadge>
            )}
            <MetaBadge tone={isActive ? 'info' : 'neutral'}>
              {isActive ? 'فعال' : 'تمام شده'}
            </MetaBadge>
          </span>
        </div>

        <section
          aria-labelledby={questionId}
          className="rounded-xl border border-neutral-20/80 bg-neutral-10/35 p-3.5"
        >
          <h3 id={questionId} className="text-neutral-90 text-[15px] font-bold">
            {poll.title}
          </h3>
          <ul className="mt-3 flex flex-col gap-2">
            {poll.options.map((option) => (
              <li key={option.id}>
                <ChoiceRow
                  option={option}
                  poll={poll}
                  maxVotes={maxVotes}
                  isBusy={vote.isPending}
                  onVote={(optionIds) =>
                    vote.mutate({ pollId: poll.id, optionIds })
                  }
                />
              </li>
            ))}
          </ul>
          {poll.allowMultiple && (
            <p className="mt-3 text-[11px] leading-5 text-neutral-60">
              درصد هر گزینه نسبت به تعداد رأی‌دهندگان است و مجموع درصدها
              می‌تواند بیشتر از ۱۰۰ شود.
            </p>
          )}
          {isVotable && hasVoted && poll.allowMultiple && (
            <div className="mt-2">
              <Button
                type="button"
                variant="ghost"
                startIcon={<Undo2 className="size-3.5" />}
                disabled={vote.isPending}
                onClick={() => vote.mutate({ pollId: poll.id, optionIds: [] })}
                className="h-8 px-2 text-xs text-neutral-60 hover:text-neutral-80"
              >
                پس‌گرفتن همه‌ی رأی‌ها
              </Button>
            </div>
          )}
        </section>

        {/* Anonymous polls never reveal who voted, so there is nothing to open. */}
        {!poll.isAnonymous && (
          <ActionRow
            leading={
              uniqueVoters.length > 0 ? (
                <span className="flex items-center -space-x-2.5 space-x-reverse">
                  {uniqueVoters.map((voter) => (
                    <StackedVoterAvatar
                      key={voter.id}
                      voter={voter}
                      cachedAvatarUrl={
                        voter.avatarAttachmentId
                          ? avatarByAttachmentId.get(voter.avatarAttachmentId)
                          : undefined
                      }
                    />
                  ))}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-10 text-primary-70"
                >
                  <Users className="size-5" />
                </span>
              )
            }
            title="مشاهده رأی‌دهندگان"
            description="چه کسانی به هر گزینه رأی داده‌اند"
            onClick={onShowVoters}
          />
        )}

        {/* Only the creator of an open poll can hand its result over to a lottery. */}
        {canConvert && (
          <ActionRow
            leading={
              <span
                aria-hidden="true"
                className="grid size-13 shrink-0 place-items-center overflow-hidden rounded-xl"
              >
                <img
                  src={emptyWheelImg}
                  alt=""
                  className="size-full scale-150 object-cover"
                />
              </span>
            }
            title="تبدیل به قرعه‌کشی"
            description="انتخاب برنده بین گزینه‌ها؛ پس از ساخت قرعه‌کشی نظرسنجی بسته می‌شود"
            badge="ویژه"
            onClick={convertToLottery}
          />
        )}
      </div>

      {(admin ? canModerate : isOwner) && !poll.isFrozen && (
        <footer className="flex shrink-0 items-center gap-2.5 border-t border-neutral-10 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {isActive && (
            <Button
              type="button"
              size="lg"
              radius="lg"
              className="h-10.5 flex-1 bg-primary-60 text-[13px] font-semibold text-white hover:bg-primary-70"
              startIcon={<CheckSquare className="size-4.5" />}
              onClick={() => setConfirming('close')}
            >
              پایان نظرسنجی
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="lg"
            radius="lg"
            startIcon={<Trash2 className="size-4" />}
            onClick={() => setConfirming('delete')}
            className={cn(
              'h-10.5 border-danger-40 text-[13px] font-semibold text-danger-50 hover:bg-danger-10 active:bg-danger-20',
              !isActive && 'flex-1',
            )}
          >
            حذف
          </Button>
        </footer>
      )}

      <ConfirmDialog
        open={confirming === 'close'}
        onOpenChange={(open) => {
          if (!closePoll.isPending) setConfirming(open ? 'close' : null);
        }}
        title="پایان نظرسنجی"
        description="با پایان نظرسنجی، دیگر کسی نمی‌تواند رأی بدهد یا رأی خود را تغییر دهد. آیا مطمئن هستید؟"
        confirmLabel="پایان نظرسنجی"
        loadingText="در حال پایان…"
        isLoading={closePoll.isPending}
        onConfirm={() =>
          closePoll.mutate(poll.id, { onSuccess: () => setConfirming(null) })
        }
      />
      <ConfirmDialog
        open={confirming === 'delete'}
        onOpenChange={(open) => {
          if (!deletePoll.isPending) setConfirming(open ? 'delete' : null);
        }}
        title="حذف نظرسنجی"
        description="نظرسنجی و همه‌ی رأی‌های آن برای همیشه حذف می‌شود و قابل بازیابی نیست. آیا مطمئن هستید؟"
        confirmLabel="حذف نظرسنجی"
        loadingText="در حال حذف…"
        tone="danger"
        isLoading={deletePoll.isPending}
        onConfirm={() =>
          deletePoll.mutate(poll.id, {
            onSuccess: () => {
              setConfirming(null);
              onClose();
            },
          })
        }
      />
    </>
  );
}
