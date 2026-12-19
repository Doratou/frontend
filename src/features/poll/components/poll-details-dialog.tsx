import { useState, type PointerEventHandler, type Ref } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useBottomSheetDrag } from '@/hooks/use-bottom-sheet-drag';
import { PollDetailsView } from './poll-details-view';
import { PollVotersView } from './poll-voters-view';
import type { Poll } from '@/features/poll/types';

interface PollDetailsDialogProps {
  poll: Poll;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// The two views swap inside one popup; the view state lives in the popup content,
// so the dialog always reopens on the details view.
function PollDetailsContent({
  poll,
  onClose,
  headerRef,
  dragHandlers,
}: {
  poll: Poll;
  onClose: () => void;
  headerRef: Ref<HTMLDivElement>;
  dragHandlers: { onPointerDown: PointerEventHandler<HTMLElement> };
}) {
  const [view, setView] = useState<'details' | 'voters'>('details');
  return view === 'voters' ? (
    <PollVotersView
      poll={poll}
      onBack={() => setView('details')}
      headerRef={headerRef}
      dragHandlers={dragHandlers}
    />
  ) : (
    <PollDetailsView
      poll={poll}
      onClose={onClose}
      onShowVoters={() => setView('voters')}
      headerRef={headerRef}
      dragHandlers={dragHandlers}
    />
  );
}

export function PollDetailsDialog({
  poll,
  open,
  onOpenChange,
}: PollDetailsDialogProps) {
  const { popupRef, backdropRef, headerRef, dragHandlers } = useBottomSheetDrag(
    {
      open,
      onClose: () => onOpenChange(false),
    },
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={popupRef}
        backdropRef={backdropRef}
        className="top-auto right-0 bottom-0 left-0 max-h-[92dvh] w-full max-w-none translate-x-0 translate-y-0 rounded-t-3xl rounded-b-none bg-white data-ending-style:translate-y-full data-ending-style:scale-100 data-ending-style:opacity-100 data-starting-style:translate-y-full data-starting-style:scale-100 data-starting-style:opacity-100 md:top-1/2 md:right-auto md:bottom-auto md:left-1/2 md:max-h-[calc(100dvh-2rem)] md:w-[calc(100%-2rem)] md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:data-ending-style:-translate-y-1/2 md:data-ending-style:scale-95 md:data-ending-style:opacity-0 md:data-starting-style:-translate-y-1/2 md:data-starting-style:scale-95 md:data-starting-style:opacity-0"
      >
        <PollDetailsContent
          poll={poll}
          onClose={() => onOpenChange(false)}
          headerRef={headerRef}
          dragHandlers={dragHandlers}
        />
      </DialogContent>
    </Dialog>
  );
}
