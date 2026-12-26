import { useId, useState, type ReactNode } from 'react';
import { Check, CheckCircle2, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { formatItemCount, formatPercent } from '@/features/checklist/format';
import type {
  ChecklistItem,
  ChecklistSectionKey,
} from '@/features/checklist/types';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { ChecklistItemRow } from './checklist-item-row';
import { checklistItemRowClass } from './checklist-item-row-styles';
import { ChecklistDustRow } from './checklist-dust-row';

interface ChecklistSectionProps {
  sectionKey: ChecklistSectionKey;
  title: string;
  dotClass: string;
  description?: string;
  emptyText: string;
  items: ChecklistItem[];
  viewerMemberId: string;
  showCreator: boolean;
  groupItemCount?: number;
  defaultOpen?: boolean;
  form?: ReactNode;
  canDeleteItem: (item: ChecklistItem) => boolean;
  onDeleteItem: (itemId: string) => void;
  deletedItemIds: ReadonlySet<string>;
  onDustComplete: (itemId: string) => void;
  isDeleting: boolean;
}

const SECTION_SURFACE_CLASSES: Record<
  ChecklistSectionKey,
  { card: string; badge: string; bar: string }
> = {
  unclaimed: {
    card: 'border-accent-30/60 bg-accent-10/20',
    badge: 'bg-accent-20/55 text-accent-80',
    bar: 'bg-accent-40',
  },
  claimed: {
    card: 'border-secondary-20/80 bg-secondary-10/25',
    badge: 'bg-secondary-10 text-secondary-80',
    bar: 'bg-secondary-60',
  },
  mine: {
    card: 'border-secondary-20/80 bg-secondary-10/25',
    badge: 'bg-secondary-10 text-secondary-80',
    bar: 'bg-secondary-60',
  },
  personal: {
    card: 'border-primary-20/80 bg-primary-10/25',
    badge: 'bg-primary-10 text-primary-80',
    bar: 'bg-primary-50',
  },
};

const ROW_EASE = [0.22, 1, 0.36, 1] as const;

export function ChecklistSection({
  sectionKey,
  title,
  dotClass,
  description,
  emptyText,
  items,
  viewerMemberId,
  showCreator,
  groupItemCount = 0,
  defaultOpen = true,
  form,
  canDeleteItem,
  onDeleteItem,
  deletedItemIds,
  onDustComplete,
  isDeleting,
}: ChecklistSectionProps) {
  const titleId = useId();
  const contentId = useId();
  const reducedMotion = useReducedMotion();
  const canRenderDust = useMediaQuery(
    '(min-width: 40rem) and (hover: hover) and (pointer: fine)',
  );
  const dustEnabled = canRenderDust && !reducedMotion;
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const surface = SECTION_SURFACE_CLASSES[sectionKey];
  const allowDustOverflow = isOpen && dustEnabled && deletedItemIds.size > 0;

  const completedPersonalCount =
    sectionKey === 'personal'
      ? items.filter((item) => item.myCompleted).length
      : 0;

  const badgeText =
    sectionKey === 'personal' && items.length > 0
      ? `${formatItemCount(items.length)} • ${formatNumber(completedPersonalCount)} تکمیل`
      : formatItemCount(items.length);

  const collapsedProgressPercent =
    sectionKey === 'personal'
      ? items.length > 0
        ? Math.round((completedPersonalCount / items.length) * 100)
        : 0
      : sectionKey === 'claimed' || sectionKey === 'mine'
        ? groupItemCount > 0
          ? Math.round((items.length / groupItemCount) * 100)
          : 0
        : 0;

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'flex flex-col rounded-2xl border p-3 transition-colors',
        surface.card,
      )}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls={contentId}
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl text-start focus-visible:outline-2 focus-visible:outline-ring"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className={cn('size-2 shrink-0 rounded-full', dotClass)}
          />
          <h2 id={titleId} className="truncate text-heading-6 text-primary-80">
            {title}
          </h2>
          <span
            className={cn(
              'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap tabular-nums',
              surface.badge,
            )}
          >
            {(sectionKey === 'claimed' || sectionKey === 'mine') &&
              items.length > 0 && (
                <Check className="size-3 shrink-0" aria-hidden="true" />
              )}
            <span>{badgeText}</span>
          </span>
        </div>

        <ChevronDown
          aria-hidden="true"
          className={cn(
            'size-4 shrink-0 text-neutral-60 transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {sectionKey !== 'unclaimed' && items.length > 0 && (
        <div
          aria-hidden={isOpen}
          className={cn(
            'grid transition-[grid-template-rows,opacity,visibility] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            isOpen
              ? 'pointer-events-none invisible grid-rows-[0fr] opacity-0'
              : 'visible grid-rows-[1fr] opacity-100',
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="flex items-center gap-2 pt-2">
              {sectionKey === 'claimed' || sectionKey === 'mine' ? (
                <CheckCircle2
                  className="size-3.5 shrink-0 text-secondary-70"
                  aria-hidden="true"
                />
              ) : null}
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background/80">
                <div
                  style={{ width: `${collapsedProgressPercent}%` }}
                  className={cn(
                    'h-full rounded-full transition-[width] duration-300',
                    surface.bar,
                  )}
                />
              </div>
              <span className="shrink-0 text-[11px] font-bold text-neutral-70 tabular-nums">
                {formatPercent(collapsedProgressPercent)}
              </span>
            </div>
          </div>
        </div>
      )}

      <div
        id={contentId}
        aria-hidden={!isOpen}
        className={cn(
          'grid transition-[grid-template-rows,opacity,visibility] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          isOpen
            ? 'visible grid-rows-[1fr] opacity-100'
            : 'pointer-events-none invisible grid-rows-[0fr] opacity-0',
        )}
      >
        <div
          className={cn(
            '-mx-1 min-h-0 px-1',
            !allowDustOverflow && 'overflow-hidden',
          )}
        >
          <div className="flex flex-col gap-3 pt-3 pb-0.5">
            {description && (
              <p className="text-caption text-neutral-60">{description}</p>
            )}

            {form}

            <div className={cn(!allowDustOverflow && 'overflow-hidden')}>
              <ul className="grid gap-2 md:grid-cols-2">
                <AnimatePresence initial={false} custom={deletedItemIds}>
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
                        exit="removed"
                        variants={{
                          removed: (removedIds: ReadonlySet<string>) => {
                            if (removedIds.has(item.id))
                              return { transition: { duration: 0 } };
                            if (reducedMotion)
                              return {
                                opacity: 0,
                                transition: { duration: 0.16 },
                              };
                            return {
                              opacity: 0,
                              x: slideOffset,
                              transition: {
                                duration: 0.36,
                                ease: ROW_EASE,
                              },
                            };
                          },
                        }}
                        className="relative min-w-0"
                      >
                        <ChecklistDustRow
                          itemId={item.id}
                          dustEnabled={dustEnabled}
                          onDustComplete={onDustComplete}
                          className={checklistItemRowClass(
                            item,
                            viewerMemberId,
                          )}
                        >
                          <ChecklistItemRow
                            item={item}
                            viewerMemberId={viewerMemberId}
                            showCreator={showCreator}
                            canDelete={canDeleteItem(item)}
                            deleteDisabled={isDeleting}
                            onDelete={onDeleteItem}
                          />
                        </ChecklistDustRow>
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
          </div>
        </div>
      </div>
    </section>
  );
}
