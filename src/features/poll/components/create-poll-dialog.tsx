import { BarChart2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { CreatePollForm } from './create-poll-form';
import { useBottomSheetDrag } from '@/hooks/use-bottom-sheet-drag';

interface CreatePollDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// The form lives inside the popup, so its state is discarded whenever the dialog closes.
export function CreatePollDialog({
  open,
  onOpenChange,
}: CreatePollDialogProps) {
  const { popupRef, backdropRef, headerRef, dragHandlers } = useBottomSheetDrag(
    {
      open,
      onClose: () => onOpenChange(false),
    },
  );

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        ref={popupRef}
        backdropRef={backdropRef}
        className="top-auto right-0 bottom-0 left-0 max-h-[92dvh] w-full max-w-none translate-x-0 translate-y-0 rounded-t-3xl rounded-b-none data-ending-style:translate-y-full data-ending-style:scale-100 data-ending-style:opacity-100 data-starting-style:translate-y-full data-starting-style:scale-100 data-starting-style:opacity-100 md:top-1/2 md:right-auto md:bottom-auto md:left-1/2 md:max-h-[calc(100dvh-2rem)] md:w-[calc(100%-2rem)] md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:data-ending-style:-translate-y-1/2 md:data-ending-style:scale-95 md:data-ending-style:opacity-0 md:data-starting-style:-translate-y-1/2 md:data-starting-style:scale-95 md:data-starting-style:opacity-0"
      >
        <div
          ref={headerRef}
          {...dragHandlers}
          className="cursor-grab touch-none select-none active:cursor-grabbing"
        >
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 mb-0.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-30 md:hidden"
          />
          <header className="flex items-center justify-between gap-3 border-b border-neutral-10 bg-background px-4 py-2.5 md:px-5 md:py-3.5">
            <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center text-secondary-70 md:size-10"
              >
                <BarChart2 className="size-5" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <DialogTitle className="text-sm font-bold text-secondary-80 md:text-heading-5">
                  نظرسنجی جدید
                </DialogTitle>
                <DialogDescription className="truncate text-[11px] text-neutral-60 md:text-caption">
                  سوال و گزینه‌های نظرسنجی را وارد کنید
                </DialogDescription>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              tone={null}
              size="icon-md"
              radius="md"
              aria-label="بستن"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => handleOpenChange(false)}
              className="relative z-10 size-10 shrink-0 touch-manipulation rounded-lg border-neutral-20 bg-white text-neutral-70 after:absolute after:-inset-2 after:content-[''] hover:bg-neutral-10 active:bg-neutral-20 focus-visible:outline-neutral-60"
            >
              <X className="size-5" />
            </Button>
          </header>
        </div>
        <CreatePollForm onDone={() => handleOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
