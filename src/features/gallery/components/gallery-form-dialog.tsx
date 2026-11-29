import type { ReactNode } from 'react';
import type { FieldErrors, UseFormRegisterReturn } from 'react-hook-form';
import { Field } from '@base-ui/react/field';
import { Image as ImageIcon, Plus, X } from 'lucide-react';
import { FieldOutline } from '@/components/custom/field-outline';
import { FormField } from '@/components/custom/form-field';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';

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
  children: ReactNode;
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
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isSubmitting) onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-140 border border-border">
        <header className="flex items-center justify-between gap-3 border-b border-secondary-70/35 bg-secondary-10 px-5 py-4.5 dark:bg-secondary-80/40">
          <div className="flex min-w-0 items-center gap-3.5">
            <span
              aria-hidden="true"
              className="grid size-13 shrink-0 place-items-center rounded-[18px] bg-secondary-70 text-white shadow-xs"
            >
              <ImageIcon className="size-7" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <DialogTitle className="text-heading-mobile-3 text-secondary-80 sm:text-heading-4 dark:text-secondary-20">
                {title}
              </DialogTitle>
              <DialogDescription className="truncate text-paragraph-sm text-muted-foreground">
                {description}
              </DialogDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-md"
            radius="md"
            aria-label="بستن"
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
            className="size-11 rounded-[14px] border-border bg-card text-foreground"
          >
            <X className="size-5" />
          </Button>
        </header>

        <form
          onSubmit={onSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex flex-col gap-5 overflow-y-auto p-6">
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

            <FormField
              className="dorato-text-field"
              data-size="lg"
              data-status={errors.description?.message ? 'error' : 'default'}
              error={errors.description?.message}
              disabled={isSubmitting}
            >
              <div
                className="dorato-floating-field relative flex h-auto min-h-24 min-w-0 items-start px-3"
                data-surface="solid"
                data-float=""
              >
                <textarea
                  rows={3}
                  dir="auto"
                  placeholder={descriptionPlaceholder}
                  maxLength={descriptionMaxLength}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.description?.message)}
                  className="dorato-floating-control w-full resize-none border-0 bg-transparent py-3 text-paragraph-sm text-foreground caret-primary-50 placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
                  {...descriptionRegistration}
                />
                <FieldOutline label={descriptionLabel} />
                <Field.Label className="dorato-floating-label absolute cursor-text truncate">
                  {descriptionLabel}
                </Field.Label>
              </div>
            </FormField>

            {children}
          </div>

          <footer className="flex items-center gap-4 border-t border-border bg-background px-6 pt-4 pb-6">
            <LoadingButton
              type="submit"
              tone="secondary"
              size="lg"
              radius="md"
              isLoading={isSubmitting}
              loadingText={loadingText}
              endIcon={<Plus className="size-5" />}
              className="flex-1 bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
            >
              {submitLabel}
            </LoadingButton>
            <Button
              type="button"
              variant="outline"
              tone="primary"
              size="lg"
              radius="md"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              انصراف
            </Button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
