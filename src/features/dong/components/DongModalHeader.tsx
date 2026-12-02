import React from 'react';
import { ChevronRight, X } from 'lucide-react';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';

interface DongModalHeaderProps {
  icon: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
  onClose: () => void;
}

export const DongModalHeader: React.FC<DongModalHeaderProps> = ({
  icon,
  title,
  description,
  onBack,
  backLabel = 'مرحله قبل',
  onClose,
}) => {
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-secondary-20/80 bg-secondary-10 px-4 py-3.5 sm:px-5 sm:py-4">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={backLabel}
            title={backLabel}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-secondary-20 bg-card/95 text-primary-80 shadow-2xs transition-colors hover:border-secondary-50 hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
          >
            <ChevronRight className="size-5 stroke-[2.2]" />
          </button>
        ) : (
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary-70 text-white shadow-xs sm:size-11"
          >
            {icon}
          </span>
        )}
        <div className="flex min-w-0 flex-col text-start">
          <DialogTitle className="truncate text-heading-5 font-bold text-primary-80">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="truncate text-caption text-neutral-60">
              {description}
            </DialogDescription>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="بستن"
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-secondary-20 bg-card/95 text-neutral-60 shadow-2xs transition-colors hover:border-danger-30 hover:bg-danger-10 hover:text-danger-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 sm:size-9"
      >
        <X className="size-4.5 stroke-[2.2]" />
      </button>
    </header>
  );
};
