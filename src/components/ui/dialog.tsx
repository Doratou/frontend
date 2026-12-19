import type { ComponentProps, Ref } from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { cn } from '@/lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

export function DialogContent({
  className,
  children,
  minimized = false,
  backdropRef,
  ...props
}: Omit<ComponentProps<typeof DialogPrimitive.Popup>, 'className'> & {
  className?: string;
  /** When true, hides the dimmed backdrop and lets touches pass through to the page behind. */
  minimized?: boolean;
  /** Optional ref for real-time backdrop opacity updates during bottom-sheet dragging. */
  backdropRef?: Ref<HTMLDivElement>;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        ref={backdropRef}
        className={cn(
          'dorato-dialog-backdrop fixed inset-0 z-50 bg-neutral-80/50 data-ending-style:pointer-events-none data-ending-style:opacity-0 data-starting-style:opacity-0',
          minimized ? 'pointer-events-none opacity-0' : 'touch-none',
        )}
      />
      {/* The portal renders outside the layout wrapper, so dir is not inherited; the app is RTL-only for now. */}
      <DialogPrimitive.Popup
        dir="rtl"
        data-slot="dialog-content"
        className={cn(
          'dorato-dialog-popup fixed top-1/2 left-1/2 z-[51] flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl bg-background text-foreground shadow-xl outline-hidden data-ending-style:pointer-events-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0',
          className,
          minimized &&
            'border-t border-neutral-30/80 shadow-[0_-12px_32px_-6px_rgba(15,23,42,0.22)] ring-1 ring-neutral-30/60',
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}
