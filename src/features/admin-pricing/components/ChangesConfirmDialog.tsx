import { ArrowLeft, Check, Info } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { Button } from '@/components/ui/button';
import type { ChangeRow } from '../utils';
import { PricingDialog } from './PricingDialog';

interface ChangesConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rows: ChangeRow[];
  note: string;
  isSaving: boolean;
  onConfirm: () => void;
}

export function ChangesConfirmDialog({
  open,
  onOpenChange,
  rows,
  note,
  isSaving,
  onConfirm,
}: ChangesConfirmDialogProps) {
  return (
    <PricingDialog
      open={open}
      onOpenChange={onOpenChange}
      isBusy={isSaving}
      icon={<Check className="size-6" />}
      title="تأیید ذخیره‌ی تغییرات"
      description="قبل و بعد از تغییر را بررسی کنید."
      footer={
        <>
          <LoadingButton
            size="lg"
            startIcon={<Check />}
            isLoading={isSaving}
            loadingText="در حال ذخیره…"
            onClick={onConfirm}
            className="md:flex-1"
          >
            تأیید و ذخیره
          </LoadingButton>
          <Button
            size="lg"
            variant="outline"
            disabled={isSaving}
            onClick={() => onOpenChange(false)}
          >
            انصراف
          </Button>
        </>
      }
    >
      <ul className="shrink-0 divide-y divide-primary-10 rounded-2xl border border-primary-20">
        {rows.map((row) => (
          <li
            key={`${row.label}-${row.before}-${row.after}`}
            className="flex flex-col gap-1 p-3 md:flex-row md:items-center md:justify-between md:gap-3"
          >
            <span className="text-caption text-neutral-70">{row.label}</span>
            <span className="flex items-center gap-2">
              <span className="text-paragraph-sm text-neutral-60">
                {row.before}
              </span>
              <ArrowLeft
                aria-label="تبدیل می‌شود به"
                className="size-4 shrink-0 text-neutral-60"
              />
              <strong className="text-paragraph-sm font-bold text-primary-80">
                {row.after}
              </strong>
            </span>
          </li>
        ))}
      </ul>
      <p className="flex shrink-0 items-center gap-2 rounded-2xl bg-primary-10 p-3 text-caption text-primary-80">
        <Info aria-hidden="true" className="size-4 shrink-0" />
        {note}
      </p>
    </PricingDialog>
  );
}
