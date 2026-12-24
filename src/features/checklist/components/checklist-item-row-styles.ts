import { cn } from '@/lib/utils';
import type { ChecklistItem } from '@/features/checklist/types';

export function checklistItemRowClass(
  item: ChecklistItem,
  viewerMemberId: string,
) {
  const isPersonal = item.type === 'PERSONAL';
  const isClaimed = item.assignee !== null;
  const isMine = item.assignee?.memberId === viewerMemberId;

  return cn(
    'flex items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors duration-200',
    isPersonal && 'border-primary-20/80 bg-background/85',
    !isPersonal && !isClaimed && 'border-neutral-20/80 bg-background/90',
    !isPersonal &&
      isClaimed &&
      isMine &&
      'border-secondary-50/70 bg-background/95',
    !isPersonal &&
      isClaimed &&
      !isMine &&
      'border-primary-20/80 bg-background/85',
  );
}
