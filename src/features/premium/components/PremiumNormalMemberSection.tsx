import { Users } from 'lucide-react';
import type { GroupPlan } from '../types';
import { HowPaymentWorksCard } from './HowPaymentWorksCard';
import { PremiumNormalBanner } from './PremiumBanner';
import { PremiumFeaturesCard } from './PremiumFeaturesCard';

export interface PremiumNormalMemberSectionProps {
  groupTitle: string;
  ownerName: string;
  status: GroupPlan['status'];
}

export function PremiumNormalMemberSection({
  groupTitle,
  ownerName,
  status,
}: PremiumNormalMemberSectionProps) {
  const isInactive = status !== 'ACTIVE';

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <PremiumNormalBanner groupTitle={groupTitle} />

        <section className="flex items-center gap-3 rounded-2xl border border-info-20 bg-info-10 p-5 sm:p-6">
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
                : `${ownerName}، مالک «${groupTitle}»، پلن را انتخاب و پرداخت می‌کند. بعد از پریمیوم شدن، همه‌ی اعضا از امکانات آن استفاده می‌کنند.`}
            </p>
          </div>
        </section>

        <PremiumFeaturesCard mode="normal" />
      </div>

      <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-96 xl:w-110.5">
        <HowPaymentWorksCard />
      </aside>
    </div>
  );
}
