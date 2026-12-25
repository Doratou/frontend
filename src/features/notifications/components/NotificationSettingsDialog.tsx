import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

interface NotificationSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function NotificationSettingsDialog({
  open,
  onOpenChange,
  children,
}: NotificationSettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border border-primary-30 bg-white">
        <header className="flex items-center justify-between gap-3 border-b border-primary-20 px-4 py-3.5 sm:px-5">
          <DialogTitle className="text-heading-5 text-primary-80">
            تنظیمات اعلانات
          </DialogTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon-md"
            aria-label="بستن تنظیمات اعلانات"
            onClick={() => onOpenChange(false)}
            className="rounded-xl text-neutral-70 hover:bg-neutral-10"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </header>
        <div className="min-h-0 overflow-y-auto pb-4">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
