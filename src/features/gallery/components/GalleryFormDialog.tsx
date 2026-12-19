import type { ReactNode } from 'react';
import type { FieldErrors, UseFormRegisterReturn } from 'react-hook-form';
import { Image as ImageIcon, Plus, X } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { TextareaField } from '@/components/custom/textarea-field';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useBottomSheetDrag } from '@/hooks/use-bottom-sheet-drag';

interface GalleryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  titleLabel: string;
  titlePlaceholder: string;
  titleMaxLength: number;
  titleRegistration: UseFormRegisterReturn<'title'>;
  descriptionLabel: string;
  descriptionPlaceholder: string;
  descriptionMaxLength: number;
  descriptionRegistration: UseFormRegisterReturn<'description'>;
  errors: FieldErrors<{ title: string; description?: string }>;
  submitLabel: string;
  loadingText: string;
  isSubmitting: boolean;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  children?: ReactNode;
}

export function GalleryFormDialog({
  open,
  onOpenChange,
  title,
  description,
  titleLabel,
  titlePlaceholder,
  titleMaxLength,
  titleRegistration,
  descriptionLabel,
  descriptionPlaceholder,
  descriptionMaxLength,
  descriptionRegistration,
  errors,
  submitLabel,
  loadingText,
  isSubmitting,
  onSubmit,
  children,
}: GalleryFormDialogProps) {
  const handleOpenChange = (next: boolean) => {
    if (isSubmitting && !next) return;
    onOpenChange(next);
  };

  const {
    popupRef,
    backdropRef,
    headerRef,
    dragHandlers,
  } = useBottomSheetDrag({
    open,
    onClose: () => handleOpenChange(false),
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        ref={popupRef}
        backdropRef={backdropRef}
        className="top-auto right-0 bottom-0 left-0 max-h-[92dvh] w-full max-w-none translate-x-0 translate-y-0 rounded-t-3xl rounded-b-none border-0 data-ending-style:translate-y-full data-ending-style:scale-100 data-ending-style:opacity-100 data-starting-style:translate-y-full data-starting-style:scale-100 data-starting-style:opacity-100 md:top-1/2 md:right-auto md:bottom-auto md:left-1/2 md:max-h-[calc(100dvh-2rem)] md:w-[calc(100%-2rem)] md:max-w-140 md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:border md:border-border md:data-ending-style:-translate-y-1/2 md:data-ending-style:scale-95 md:data-ending-style:opacity-0 md:data-starting-style:-translate-y-1/2 md:data-starting-style:scale-95 md:data-starting-style:opacity-0"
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
                <ImageIcon className="size-5" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <DialogTitle className="text-sm font-bold text-secondary-80 md:text-heading-5">
                  {title}
                </DialogTitle>
                <DialogDescription className="truncate text-[11px] text-neutral-60 md:text-caption">
                  {description}
                </DialogDescription>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              tone="secondary"
              size="icon-md"
              radius="md"
              aria-label="بستن"
              disabled={isSubmitting}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => handleOpenChange(false)}
              className="relative z-10 size-10 shrink-0 touch-manipulation rounded-lg border-secondary-20 bg-secondary-10/40 text-secondary-70 after:absolute after:-inset-2 after:content-[''] hover:border-secondary-30 hover:bg-secondary-10 hover:text-secondary-80 focus-visible:outline-secondary-60"
            >
              <X className="size-5" />
            </Button>
          </header>
        </div>

        <form
          onSubmit={onSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex flex-col gap-4 overflow-y-auto px-4 py-4 md:gap-5 md:p-6">
            <TextField
              label={`${titleLabel} *`}
              fieldSize="lg"
              autoComplete="off"
              placeholder={titlePlaceholder}
              maxLength={titleMaxLength}
              disabled={isSubmitting}
              error={errors.title?.message}
              {...titleRegistration}
            />

            <TextareaField
              label={descriptionLabel}
              fieldSize="lg"
              rows={3}
              dir="rtl"
              placeholder={descriptionPlaceholder}
              maxLength={descriptionMaxLength}
              disabled={isSubmitting}
              error={errors.description?.message}
              className="resize-none"
              {...descriptionRegistration}
            />

            {children}
          </div>

          <footer className="flex items-center gap-2.5 border-t border-neutral-20 bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:gap-3 md:px-6 md:pt-4 md:pb-6">
            <LoadingButton
              type="submit"
              tone="secondary"
              size="lg"
              radius="md"
              isLoading={isSubmitting}
              loadingText={loadingText}
              endIcon={<Plus className="size-4 md:size-5" />}
              className="h-10 flex-1 bg-secondary-70 text-xs font-bold text-neutral-10 hover:bg-secondary-80 focus-visible:outline-secondary-60 md:h-10.5 md:text-button-lg"
            >
              {submitLabel}
            </LoadingButton>
            <Button
              type="button"
              variant="outline"
              tone="secondary"
              size="lg"
              radius="md"
              disabled={isSubmitting}
              onClick={() => handleOpenChange(false)}
              className="h-10 px-4 text-xs font-bold focus-visible:outline-secondary-60 md:h-10.5 md:px-5 md:text-button-lg"
            >
              انصراف
            </Button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
