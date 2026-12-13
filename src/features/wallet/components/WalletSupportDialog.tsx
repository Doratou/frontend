import { Headphones, Mail, MessageCircle } from 'lucide-react';
import { DialogTitleBar } from '@/components/custom/dialog-title-bar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';

export interface WalletSupportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WalletSupportDialog({
  open,
  onOpenChange,
}: WalletSupportDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitleBar
          tone="primary"
          icon={<Headphones className="size-5.5" />}
          title="پشتیبانی پرداخت"
          description="پیگیری تراکنش‌های ناموفق یا کسر وجه"
          onClose={() => onOpenChange(false)}
        />

        <div className="flex flex-col gap-4 p-5">
          <p className="text-paragraph-sm leading-6 text-neutral-70">
            در صورت کسر مبلغ از حساب بانکی بدون افزایش توکن، مبلغ معمولاً تا ۷۲
            ساعت کاری به‌صورت خودکار به حساب شما بازمی‌گردد. برای پیگیری سریع‌تر
            کد پیگیری تراکنش را برای تیم پشتیبانی ارسال کنید.
          </p>

          <div className="flex flex-col gap-2.5 rounded-2xl border border-primary-10 bg-primary-10/50 p-3.5 text-caption">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-neutral-60">
                <Mail className="size-4 text-primary-60" aria-hidden="true" />
                ایمیل پشتیبانی
              </span>
              <bdi dir="ltr" className="font-semibold text-primary-80">
                support@dorato.ir
              </bdi>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-neutral-60">
                <MessageCircle
                  className="size-4 text-primary-60"
                  aria-hidden="true"
                />
                پشتیبانی تلگرام
              </span>
              <bdi dir="ltr" className="font-semibold text-primary-80">
                @dorato_support
              </bdi>
            </div>
          </div>

          <Button
            type="button"
            size="lg"
            radius="lg"
            onClick={() => onOpenChange(false)}
            className="w-full"
          >
            متوجه شدم
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
