import type { PointerEventHandler, ReactNode, Ref } from 'react';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';

interface PollDialogHeaderProps {
  icon: ReactNode;
  title: string;
  description: ReactNode;
  /** Control placed at the far end of the header (close or back button). */
  action: ReactNode;
  /** Optional ref for bottom-sheet drag handle measurement. */
  headerRef?: Ref<HTMLDivElement>;
  /** Optional pointer handlers for mobile swipe-down-to-close. */
  dragHandlers?: { onPointerDown: PointerEventHandler<HTMLElement> };
}

export function PollDialogHeader({
  icon,
  title,
  description,
  action,
  headerRef,
  dragHandlers,
}: PollDialogHeaderProps) {
  return (
    <div
      ref={headerRef}
      {...dragHandlers}
      className="cursor-grab touch-none select-none active:cursor-grabbing"
    >
      <div
        aria-hidden="true"
        className="mx-auto mt-2.5 mb-0.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-30 md:hidden"
      />
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-10 bg-white px-4 py-2.5 md:px-5 md:py-3.5">
        <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center text-primary-70 md:size-10"
          >
            {icon}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <DialogTitle className="text-sm font-bold text-neutral-90 md:text-heading-5">
              {title}
            </DialogTitle>
            <DialogDescription className="truncate text-[11px] text-neutral-60 md:text-caption">
              {description}
            </DialogDescription>
          </div>
        </div>
        {action}
      </header>
    </div>
  );
}
