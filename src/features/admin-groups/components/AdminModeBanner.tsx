import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface AdminModeBannerProps {
  groupTitle: string;
  onExit: () => void;
}

export function AdminModeBanner({ groupTitle, onExit }: AdminModeBannerProps) {
  return (
    <div
      role="status"
      className="flex w-full flex-col gap-2.5 border-b border-[#ffb76f] bg-[#fff4ea] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-2.5">
        <span className="inline-flex h-7 shrink-0 items-center justify-center rounded-[8px] border-[1.5px] border-[#f9b233] bg-[#fff7ea] px-2.5 text-xs font-semibold whitespace-nowrap text-[#f9b233] sm:h-8 sm:px-3">
          حالت ادمین
        </span>
        <p className="text-xs leading-5 text-[#954b00] sm:truncate sm:text-sm sm:leading-[26px]">
          شما با نقش مالک وارد اکیپ «{groupTitle}» شده‌اید. اعضای اکیپ این ورود
          را نمی‌بینند.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        size="md"
        onClick={onExit}
        className="h-[35px] w-full shrink-0 gap-2 rounded-[10px] border-[#3a3587] px-3 text-sm font-medium text-[#3a3587] hover:bg-[#3a3587]/5 sm:w-auto"
      >
        <span>خروج از اکیپ</span>
        <LogOut className="size-4 text-[#005249]" aria-hidden="true" />
      </Button>
    </div>
  );
}
