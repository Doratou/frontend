import React from 'react';
import { X } from 'lucide-react';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';

interface DongModalHeaderProps {
  icon: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  onClose: () => void;
}

export const DongModalHeader: React.FC<DongModalHeaderProps> = ({
  icon,
  title,
  description,
  onClose,
}) => {
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-secondary-20/80 bg-secondary-10 px-5 py-4">
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary-70 text-white shadow-xs"
        >
          {icon}
        </span>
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
        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-secondary-20 bg-white/95 text-neutral-60 shadow-2xs transition-all hover:border-danger-30 hover:bg-danger-10 hover:text-danger-50 active:scale-95"
      >
        <X className="size-4.5 stroke-[2.2]" />
      </button>
    </header>
  );
};
