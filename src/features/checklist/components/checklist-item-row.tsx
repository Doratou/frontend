import { useId } from 'react';
import { Check } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { DeleteIconButton } from '@/components/custom/delete-icon-button';
import { useSetPersonalCompletion } from '@/features/checklist/hooks/use-set-personal-completion';
import { useToggleClaim } from '@/features/checklist/hooks/use-toggle-claim';
import type { ChecklistItem } from '@/features/checklist/types';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { useGroupId } from '@/hooks/use-group-id';
import { cn } from '@/lib/utils';
import { ChecklistAssigneeChip } from './checklist-assignee-chip';
import { ChecklistAvatar } from './checklist-avatar';

interface ChecklistItemRowProps {
  item: ChecklistItem;
  viewerMemberId: string;
  showCreator: boolean;
  canDelete?: boolean;
  deleteDisabled?: boolean;
  onDelete?: (itemId: string) => void;
}

const checkboxClassName =
  'grid size-5.5 shrink-0 place-items-center rounded-md border-[1.5px] outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-60 disabled:cursor-default motion-reduce:transition-none';

function PersonalCompletionCheckbox({
  item,
  titleId,
}: {
  item: ChecklistItem;
  titleId: string;
}) {
  const admin = useGroupAdminMode();
  const groupId = useGroupId();
  const { isPending, mutate } = useSetPersonalCompletion(groupId, item.id);

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={item.myCompleted}
      aria-labelledby={titleId}
      aria-busy={isPending}
      disabled={admin || !item.canSetCompletion || isPending}
      onClick={() => {
        if (!admin) mutate(!item.myCompleted);
      }}
      className={cn(
        checkboxClassName,
        'enabled:cursor-pointer',
        item.myCompleted
          ? 'border-secondary-60 bg-secondary-10 text-secondary-70'
          : 'border-primary-30 bg-background enabled:hover:border-secondary-60',
        isPending && 'opacity-60',
      )}
    >
      {item.myCompleted && (
        <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
      )}
    </button>
  );
}

export function ChecklistItemRow({
  item,
  viewerMemberId,
  showCreator,
  canDelete,
  deleteDisabled,
  onDelete,
}: ChecklistItemRowProps) {
  const admin = useGroupAdminMode();
  const groupId = useGroupId();
  const titleId = useId();
  const reducedMotion = useReducedMotion();
  const toggleClaim = useToggleClaim(groupId);

  const isPersonal = item.type === 'PERSONAL';
  const isClaimed = item.assignee !== null;
  const isMine = item.assignee?.memberId === viewerMemberId;
  const canToggle = !admin && (item.canClaim || item.canRelease);

  return (
    <>
      {isPersonal ? (
        <PersonalCompletionCheckbox item={item} titleId={titleId} />
      ) : (
        <button
          type="button"
          role="checkbox"
          aria-checked={isClaimed}
          aria-labelledby={titleId}
          aria-busy={toggleClaim.isPending}
          disabled={!canToggle || toggleClaim.isPending}
          onClick={() =>
            toggleClaim.mutate({ itemId: item.id, release: item.canRelease })
          }
          className={cn(
            checkboxClassName,
            !isClaimed &&
              'border-neutral-40 bg-background enabled:cursor-pointer enabled:hover:border-secondary-60',
            isClaimed && isMine && 'border-secondary-60 text-secondary-70',
            isClaimed && !isMine && 'border-primary-30 text-primary-50',
            toggleClaim.isPending && 'opacity-60',
          )}
        >
          {isClaimed && (
            <motion.span
              initial={reducedMotion ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 24 }}
              className="inline-flex"
            >
              <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
            </motion.span>
          )}
        </button>
      )}

      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          id={titleId}
          className="text-caption font-bold break-words text-primary-80"
        >
          {item.title}
        </span>
        {showCreator && item.creator && (
          <span className="flex items-center gap-1.5 text-caption text-neutral-60">
            <ChecklistAvatar
              userId={item.creator.userId}
              name={item.creator.name}
              avatarUrl={item.creator.avatarUrl}
              className="size-4.5"
            />
            <span className="min-w-0 break-words">
              توسط {item.creator.name}
            </span>
          </span>
        )}
      </span>

      {item.assignee && (
        <ChecklistAssigneeChip assignee={item.assignee} isMine={isMine} />
      )}

      {canDelete && onDelete && (
        <DeleteIconButton
          aria-label={`حذف «${item.title}»`}
          disabled={deleteDisabled}
          onClick={() => onDelete(item.id)}
          className="size-8"
        />
      )}
    </>
  );
}
