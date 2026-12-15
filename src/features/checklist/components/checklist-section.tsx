import { useId, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { formatItemCount } from '@/features/checklist/format';
import type { ChecklistItem } from '@/features/checklist/types';
import { cn } from '@/lib/utils';
import { ChecklistItemRow } from './checklist-item-row';

interface ChecklistSectionProps {
  title: string;
  dotClass: string;
  description?: string;
  emptyText: string;
  items: ChecklistItem[];
  viewerMemberId: string;
  showCreator: boolean;
  form?: ReactNode;
  canDeleteItem: (item: ChecklistItem) => boolean;
  onDeleteItem: (itemId: string) => void;
}

const ROW_EASE = [0.22, 1, 0.36, 1] as const;

function checklistItemRowClass(item: ChecklistItem, viewerMemberId: string) {
  const isPersonal = item.type === 'PERSONAL';
  const isClaimed = item.assignee !== null;
  const isMine = item.assignee?.memberId === viewerMemberId;

  return cn(
    'flex items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors duration-200',
    isPersonal && 'border-primary-20 bg-primary-10/60',
    !isPersonal && !isClaimed && 'border-neutral-20 bg-background',
    !isPersonal && isClaimed && isMine && 'border-secondary-60 bg-secondary-10',
    !isPersonal && isClaimed && !isMine && 'border-primary-20 bg-primary-10',
  );
}

export function ChecklistSection({
  title,
  dotClass,
  description,
  emptyText,
  items,
  viewerMemberId,
  showCreator,
  form,
  canDeleteItem,
  onDeleteItem,
}: ChecklistSectionProps) {
  const titleId = useId();
  const reducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-2xl border border-neutral-20 p-3"
    >
      <header className="flex items-center justify-between gap-2">
        <h2
          id={titleId}
          className="flex items-center gap-2 text-heading-6 text-primary-80"
        >
          <span
            aria-hidden="true"
            className={cn('size-2 rounded-full', dotClass)}
          />
          {title}
        </h2>
        <span className="rounded-full bg-neutral-20/50 px-2 py-0.5 text-caption whitespace-nowrap text-neutral-70 tabular-nums">
          {formatItemCount(items.length)}
        </span>
      </header>

      {description && (
        <p className="text-caption text-neutral-60">{description}</p>
      )}

      {form}

      <div className="overflow-hidden">
        <ul className="grid gap-2 md:grid-cols-2">
          <AnimatePresence initial={false}>
            {items.map((item, index) => {
              const isPersonal = item.type === 'PERSONAL';
              // In the RTL 2-column grid, even indices sit on the right column
              // and odd indices on the left, so each exits/enters toward its own edge.
              const slideOffset = index % 2 === 0 ? 56 : -56;

              return (
                <motion.li
                  key={item.id}
                  initial={
                    reducedMotion ? false : { opacity: 0, x: slideOffset }
                  }
                  animate={{
                    opacity: 1,
                    x: 0,
                    transition: {
                      duration: reducedMotion ? 0 : 0.36,
                      delay: reducedMotion ? 0 : isPersonal ? 0 : 0.3,
                      ease: ROW_EASE,
                    },
                  }}
                  exit={
                    reducedMotion
                      ? { opacity: 0, transition: { duration: 0 } }
                      : {
                          opacity: 0,
                          x: slideOffset,
                          transition: { duration: 0.36, ease: ROW_EASE },
                        }
                  }
                  className={checklistItemRowClass(item, viewerMemberId)}
                >
                  <ChecklistItemRow
                    item={item}
                    viewerMemberId={viewerMemberId}
                    showCreator={showCreator}
                    canDelete={canDeleteItem(item)}
                    onDelete={onDeleteItem}
                  />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>

        {items.length === 0 && (
          <motion.p
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: reducedMotion ? 0 : 0.24,
              delay: reducedMotion ? 0 : 0.32,
            }}
            className="py-2 text-center text-caption text-neutral-60"
          >
            {emptyText}
          </motion.p>
        )}
      </div>
    </section>
  );
}
