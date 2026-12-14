import { ArrowRight, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { GroupPlan } from '../types';
import { PremiumNormalBanner } from './PremiumBanner';

export interface PremiumNormalMemberSectionProps {
  groupTitle: string;
  ownerName: string;
  status: GroupPlan['status'];
  onBackToDashboard: () => void;
  onOpenInfo: () => void;
}

export function PremiumNormalMemberSection({
  groupTitle,
  ownerName,
  status,
  onBackToDashboard,
  onOpenInfo,
}: PremiumNormalMemberSectionProps) {
  const isInactive = status !== 'ACTIVE';

  return (
    <div className="flex flex-col gap-4">
      <PremiumNormalBanner groupTitle={groupTitle} onOpenInfo={onOpenInfo} />

      <section className="flex flex-col gap-4 rounded-2xl border border-info-20 bg-info-10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-start gap-3 sm:items-center">
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-info-20 bg-white text-info-50"
          >
            <Users className="size-5.5" />
          </span>
          <div className="min-w-0 flex-1 text-right">
            <h3 className="text-heading-5 text-info-60">
              {isInactive
                ? 'این اکیپ دیگر فعال نیست'
                : 'فقط مالک اکیپ می‌تواند پریمیوم کند'}
            </h3>
            <p className="mt-1 text-paragraph-sm text-neutral-80">
              {isInactive
                ? 'اکیپ در وضعیت تسویه یا آرشیو قرار دارد و امکان ارتقا به پریمیوم وجود ندارد.'
                : `${ownerName}، مالک «${groupTitle}»، پلن را انتخاب و پرداخت می‌کند. پس از فعال‌سازی، همه‌ی اعضا بدون پرداخت جداگانه از امکانات پریمیوم استفاده می‌کنند.`}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          tone="primary"
          size="md"
          radius="md"
          onClick={onBackToDashboard}
          startIcon={<ArrowRight className="size-4" />}
          className="shrink-0 self-start bg-white sm:self-center"
        >
          بازگشت به داشبورد
        </Button>
      </section>
    </div>
  );
}
