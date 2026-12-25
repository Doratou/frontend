import type { ReactNode } from 'react';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useBottomSheetDrag } from '@/hooks/use-bottom-sheet-drag';

interface PricingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  icon: ReactNode;
  footer: ReactNode;
  children: ReactNode;
  isBusy?: boolean;
}

/** Bottom sheet on mobile, centered dialog on desktop. */
export function PricingDialog({
  open,
  onOpenChange,
  title,
  description,
  icon,
  footer,
  children,
  isBusy = false,
}: PricingDialogProps) {
  // Closing is blocked while a request is running.
  const close = () => {
    if (!isBusy) onOpenChange(false);
  };
  const { popupRef, backdropRef, headerRef, dragHandlers } = useBottomSheetDrag(
    { open, onClose: close },
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) onOpenChange(true);
        else close();
      }}
    >
      <DialogContent
        ref={popupRef}
        backdropRef={backdropRef}
        className="top-auto right-0 bottom-0 left-0 max-h-[92dvh] w-full max-w-none translate-x-0 translate-y-0 rounded-t-3xl rounded-b-none data-ending-style:translate-y-full data-ending-style:scale-100 data-ending-style:opacity-100 data-starting-style:translate-y-full data-starting-style:scale-100 data-starting-style:opacity-100 md:top-1/2 md:right-auto md:bottom-auto md:left-1/2 md:max-h-[calc(100dvh-2rem)] md:w-[calc(100%-2rem)] md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:data-ending-style:-translate-y-1/2 md:data-ending-style:scale-95 md:data-ending-style:opacity-0 md:data-starting-style:-translate-y-1/2 md:data-starting-style:scale-95 md:data-starting-style:opacity-0"
      >
        <div
          ref={headerRef}
          {...dragHandlers}
          className="shrink-0 cursor-grab touch-none select-none active:cursor-grabbing md:cursor-auto md:active:cursor-auto"
        >
          <div
            aria-hidden="true"
            className="mx-auto my-2 h-1.5 w-10 rounded-full bg-primary-20 md:hidden"
          />
          <DialogTitleBar
            tone="primary"
            icon={icon}
            title={title}
            description={description}
            onClose={close}
          />
        </div>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto p-4">
          {children}
        </div>
        <footer className="flex shrink-0 flex-col gap-2.5 border-t border-primary-20 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] md:flex-row">
          {footer}
        </footer>
      </DialogContent>
    </Dialog>
  );
}
