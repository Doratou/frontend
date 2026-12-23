import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface AdminModeBannerProps {
  groupTitle: string;
  onExit: () => void;
}

export function AdminModeBanner({ groupTitle, onExit }: AdminModeBannerProps) {
  return (
    <header className="flex w-full items-center justify-between gap-2.5 rounded-md border border-primary-20 bg-card px-3 py-2.5 sm:gap-4 sm:px-4">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary-10 text-primary-70 sm:size-10">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </span>
        <div role="status" className="min-w-0">
          <p className="text-caption font-medium text-primary-70">
            مشاهدهٔ مدیریتی
          </p>
          <p
            dir="auto"
            className="truncate text-button-md font-bold text-primary-80"
            title={groupTitle}
          >
            {groupTitle}
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        radius="md"
        onClick={onExit}
        startIcon={<ArrowRight className="size-4" aria-hidden="true" />}
        aria-label="بازگشت به پنل ادمین"
        className="min-h-11 shrink-0 gap-1.5 border-primary-30 px-2.5 text-button-sm font-semibold sm:gap-2 sm:px-3"
      >
        <span className="sm:hidden">پنل ادمین</span>
        <span className="hidden sm:inline">بازگشت به پنل ادمین</span>
      </Button>
    </header>
  );
}
