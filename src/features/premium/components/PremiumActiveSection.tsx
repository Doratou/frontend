import { useState } from 'react';
import {
  Calendar,
  Clock,
  HardDrive,
  Image as ImageIcon,
  Sparkles,
  Users,
} from 'lucide-react';
import { toast } from '@/components/custom/toast';
import { formatNumber } from '@/utils/format';
import { getPremiumErrorMessage } from '../api/premium-error';
import { BASE_STORAGE_MIB } from '../config';
import { formatMib, formatPersianLongDate } from '../format';
import { usePremiumPayments } from '../hooks/use-premium-payments';
import { useSharePremiumPayments } from '../hooks/use-share-premium-payments';
import type { GroupPlan, PremiumTopUpKind } from '../types';
import { bytesToMib, clampPercent } from '../utils';
import { PremiumActiveBanner } from './PremiumBanner';
import { PremiumFeaturesCard } from './PremiumFeaturesCard';
import { PremiumPaymentsCard } from './PremiumPaymentsCard';
import { PremiumStatusCard } from './PremiumStatusCard';
import { PremiumTopUpModal } from './PremiumTopUpModal';

export interface PremiumActiveSectionProps {
  groupId: string;
  groupTitle: string;
  ownerName: string;
  plan: GroupPlan;
  onTopUpWallet: () => void;
  initialModal: PremiumTopUpKind | null;
}

export function PremiumActiveSection({
  groupId,
  groupTitle,
  ownerName,
  plan,
  onTopUpWallet,
  initialModal,
}: PremiumActiveSectionProps) {
  const [activeModal, setActiveModal] = useState<PremiumTopUpKind | null>(
    initialModal,
  );

  const paymentsQuery = usePremiumPayments(groupId, true);
  const shareMutation = useSharePremiumPayments(groupId);

  const canManage = plan.canManage && plan.status === 'ACTIVE';

  const totalDays = Math.max(1, plan.premiumTotalDays);
  const remainingDays = Math.max(0, plan.premiumRemainingDays);
  const elapsedDays = Math.max(0, totalDays - remainingDays);

  const memberLimit = Math.max(1, plan.memberLimit);
  const freeMemberSlots = Math.max(0, memberLimit - plan.activeMembers);

  const storageLimitMib = Math.max(
    BASE_STORAGE_MIB,
    bytesToMib(plan.storageLimitBytes),
  );
  const storageUsedMib = bytesToMib(plan.storageUsedBytes);
  const storagePurchasedMib = bytesToMib(plan.storagePurchasedBytes);
  const storageFreeMib = Math.max(0, storageLimitMib - storageUsedMib);

  const hamyarTotal = Math.max(0, plan.hamyarUsesTotal);
  const hamyarRemaining = Math.max(0, plan.hamyarUsesRemaining);
  const hamyarUsed = Math.max(0, hamyarTotal - hamyarRemaining);
  const isHamyarExhausted = hamyarTotal > 0 && hamyarRemaining === 0;

  const handleShareToDong = async () => {
    try {
      await shareMutation.mutateAsync();
      toast.success('هزینه‌ی پریمیوم در دنگ اکیپ ثبت و به‌روزرسانی شد.');
    } catch (error) {
      toast.error(getPremiumErrorMessage(error, 'ثبت هزینه در دنگ انجام نشد.'));
    }
  };

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <PremiumActiveBanner groupTitle={groupTitle} plan={plan} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <PremiumStatusCard
              title="مدت"
              subtitle={
                plan.premiumUntil
                  ? `تا ${formatPersianLongDate(plan.premiumUntil)}`
                  : 'مدت پریمیوم'
              }
              icon={<Clock className="size-5.5" />}
              primaryValue={formatNumber(remainingDays)}
              secondaryValue={`روز مانده از ${formatNumber(totalDays)}`}
              progressPercent={clampPercent(remainingDays, totalDays)}
              footnote={`${formatNumber(elapsedDays)} روز از پریمیوم گذشته است`}
              showAction={canManage}
              actionLabel="تمدید مدت"
              actionIcon={<Calendar className="size-4.5" />}
              onAction={() => setActiveModal('duration')}
            />

            <PremiumStatusCard
              title="نفرات"
              subtitle="ظرفیت اعضای اکیپ"
              icon={<Users className="size-5.5" />}
              primaryValue={formatNumber(plan.activeMembers)}
              secondaryValue={`از ${formatNumber(memberLimit)} نفر`}
              progressPercent={clampPercent(plan.activeMembers, memberLimit)}
              footnote={
                freeMemberSlots > 0
                  ? `ظرفیت ${formatNumber(freeMemberSlots)} نفر دیگر خالی است`
                  : 'ظرفیت اعضای اکیپ تکمیل شده است'
              }
              showAction={canManage}
              actionLabel="افزایش ظرفیت"
              actionIcon={<Users className="size-4.5" />}
              onAction={() => setActiveModal('members')}
            />

            <PremiumStatusCard
              title="همیار هوشمند"
              subtitle="درخواست‌های همیار اکیپ"
              icon={<Sparkles className="size-5.5" />}
              primaryValue={formatNumber(hamyarRemaining)}
              secondaryValue={`از ${formatNumber(hamyarTotal)} درخواست مانده`}
              progressPercent={
                isHamyarExhausted
                  ? 100
                  : clampPercent(hamyarUsed, Math.max(1, hamyarTotal))
              }
              variant={isHamyarExhausted ? 'exhausted' : 'default'}
              footnote={
                isHamyarExhausted
                  ? 'درخواست‌های رایگان تمام شده؛ برای ادامه‌ی استفاده از همیار، تمدید کن'
                  : `${formatNumber(hamyarUsed)} درخواست استفاده شده؛ هر زمان می‌توانی تمدید کنی`
              }
              showAction={canManage}
              actionLabel={
                isHamyarExhausted ? 'تمدید درخواست‌ها' : 'افزودن درخواست'
              }
              actionIcon={<Sparkles className="size-4.5" />}
              onAction={() => setActiveModal('hamyar')}
            />

            <PremiumStatusCard
              title="فضای تصاویر"
              subtitle="ظرفیت گالری اکیپ"
              icon={<HardDrive className="size-5.5" />}
              primaryValue={formatNumber(storageUsedMib)}
              secondaryValue={`از ${formatMib(storageLimitMib)}`}
              progressPercent={clampPercent(storageUsedMib, storageLimitMib)}
              footnote={`${formatNumber(BASE_STORAGE_MIB)} رایگان + ${formatNumber(storagePurchasedMib)} خریداری‌شده · ${formatNumber(storageFreeMib)} آزاد`}
              showAction={canManage}
              actionLabel="افزایش فضا"
              actionIcon={<ImageIcon className="size-4.5" />}
              onAction={() => setActiveModal('storage')}
            />
          </div>

          <PremiumFeaturesCard
            mode="active"
            purchasedStorageMib={storagePurchasedMib}
            hamyarUsesRemaining={hamyarRemaining}
            hamyarUsesTotal={hamyarTotal}
          />
        </div>

        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-96 xl:w-110.5">
          <PremiumPaymentsCard
            paymentsData={paymentsQuery.data}
            isLoading={paymentsQuery.isLoading}
            canManage={canManage}
            ownerName={ownerName}
            onShareToDong={() => void handleShareToDong()}
            isSharing={shareMutation.isPending}
          />

          <section className="flex w-full flex-col gap-2 rounded-2xl border border-info-20 bg-info-10 p-5 text-right">
            <h2 className="text-heading-6 text-info-60">
              بعد از پایان پریمیوم
            </h2>
            <p className="text-paragraph-sm text-neutral-80">
              اکیپ مستقیم وارد مرحله‌ی تسویه می‌شود و بعد از آن آرشیو می‌شود؛
              دوباره به اکیپ عادی برنمی‌گردد. اطلاعات و عکس‌ها در آرشیو
              می‌مانند.
            </p>
          </section>
        </aside>
      </div>

      {canManage && (
        <PremiumTopUpModal
          groupId={groupId}
          plan={plan}
          kind={activeModal}
          onClose={() => setActiveModal(null)}
          onTopUpWallet={onTopUpWallet}
        />
      )}
    </>
  );
}
