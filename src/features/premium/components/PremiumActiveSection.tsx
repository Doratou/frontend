import { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  HardDrive,
  Image as ImageIcon,
  Sparkles,
  Users,
} from 'lucide-react';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { useMediaQuery } from '@/hooks/use-media-query';
import { formatNumber } from '@/utils/format';
import { getPremiumErrorMessage } from '../api/premium-error';
import { BASE_STORAGE_MIB } from '../config';
import { formatMib, formatPersianLongDate } from '../format';
import { usePremiumPayments } from '../hooks/use-premium-payments';
import { usePurchasePremium } from '../hooks/use-purchase-premium';
import { useSharePremiumPayments } from '../hooks/use-share-premium-payments';
import {
  clearPremiumTopUpDraft,
  loadPremiumTopUpDraft,
  savePremiumTopUpDraft,
} from '../premium-draft';
import type { GroupPlan, PremiumTopUpKind } from '../types';
import { bytesToMib, clampPercent } from '../utils';
import { PremiumActiveBanner } from './PremiumBanner';
import { PremiumActiveMobileView } from './PremiumActiveMobileView';
import { PremiumDongExpenseCard } from './PremiumDongExpenseCard';
import { PremiumPaymentsCard } from './PremiumPaymentsCard';
import { PremiumStatusCard } from './PremiumStatusCard';
import { PremiumTopUpModal } from './PremiumTopUpModal';

export interface PremiumActiveSectionProps {
  groupId: string;
  groupTitle: string;
  ownerName: string;
  plan: GroupPlan;
  onTopUpWallet: (neededTokens?: number) => void;
  onOpenInfo: () => void;
  initialModal: PremiumTopUpKind | null;
}

export function PremiumActiveSection({
  groupId,
  groupTitle,
  ownerName,
  plan,
  onTopUpWallet,
  onOpenInfo,
  initialModal,
}: PremiumActiveSectionProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)', true);
  const savedDraft = useMemo(() => loadPremiumTopUpDraft(groupId), [groupId]);
  const [activeModal, setActiveModal] = useState<PremiumTopUpKind | null>(
    () => initialModal ?? savedDraft?.kind ?? null,
  );
  const [restoredAmount, setRestoredAmount] = useState<number | undefined>(
    () => (!initialModal && savedDraft ? savedDraft.amount : undefined),
  );

  const paymentsQuery = usePremiumPayments(groupId, true);
  const purchaseMutation = usePurchasePremium(groupId);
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

  const paymentsErrorMessage = paymentsQuery.isError
    ? getPremiumErrorMessage(
        paymentsQuery.error,
        'دریافت تاریخچه پرداخت‌ها انجام نشد.',
      )
    : null;

  const handleOpenModal = (kind: PremiumTopUpKind) => {
    setRestoredAmount(undefined);
    clearPremiumTopUpDraft(groupId);
    setActiveModal(kind);
  };

  const handleCloseModal = () => {
    setActiveModal(null);
    setRestoredAmount(undefined);
    clearPremiumTopUpDraft(groupId);
  };

  const handleTopUpFromModal = (
    kind: PremiumTopUpKind,
    amount: number,
    neededTokens?: number,
  ) => {
    savePremiumTopUpDraft(groupId, { kind, amount });
    setActiveModal(null);
    onTopUpWallet(neededTokens);
  };

  const handlePurchaseQuote = async (quoteId: string) => {
    const result = await purchaseMutation.mutateAsync(quoteId);
    clearPremiumTopUpDraft(groupId);
    return result;
  };

  const handleShareToDong = async () => {
    try {
      await shareMutation.mutateAsync();
      toast.success('هزینه‌ی پریمیوم در دنگ اکیپ ثبت و به‌روزرسانی شد.');
    } catch (error) {
      toast.error(getPremiumErrorMessage(error, 'ثبت هزینه در دنگ انجام نشد.'));
    }
  };

  const outlineActionClass =
    'w-full text-accent-80 hover:bg-accent-10 hover:text-accent-80';

  return (
    <>
      {!isDesktop ? (
        <PremiumActiveMobileView
          groupTitle={groupTitle}
          plan={plan}
          canManage={canManage}
          remainingDays={remainingDays}
          memberLimit={memberLimit}
          freeMemberSlots={freeMemberSlots}
          storageUsedMib={storageUsedMib}
          storageLimitMib={storageLimitMib}
          storageFreeMib={storageFreeMib}
          hamyarTotal={hamyarTotal}
          hamyarRemaining={hamyarRemaining}
          isHamyarExhausted={isHamyarExhausted}
          paymentsData={paymentsQuery.data}
          isPaymentsLoading={paymentsQuery.isLoading}
          isPaymentsError={paymentsQuery.isError}
          paymentsErrorMessage={paymentsErrorMessage}
          onRetryPayments={() => void paymentsQuery.refetch()}
          onOpenModal={handleOpenModal}
          onOpenInfo={onOpenInfo}
          onShareToDong={() => void handleShareToDong()}
          isSharing={shareMutation.isPending}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <PremiumActiveBanner
            groupTitle={groupTitle}
            plan={plan}
            onOpenInfo={onOpenInfo}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_25rem]">
            <div className="flex min-w-0 flex-col gap-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                <PremiumStatusCard
                  title="مدت"
                  subtitle={
                    plan.premiumUntil
                      ? `تا ${formatPersianLongDate(plan.premiumUntil)}`
                      : 'مدت پریمیوم'
                  }
                  icon={<Clock className="size-5" />}
                  primaryValue={formatNumber(remainingDays)}
                  secondaryValue={`روز مانده از ${formatNumber(totalDays)}`}
                  progressPercent={clampPercent(remainingDays, totalDays)}
                  progressLabel="درصد روزهای باقی‌مانده پریمیوم"
                  footnote={`${formatNumber(elapsedDays)} روز از پریمیوم گذشته است`}
                  action={
                    canManage ? (
                      <Button
                        type="button"
                        variant="outline"
                        tone="accent"
                        size="md"
                        radius="md"
                        onClick={() => handleOpenModal('duration')}
                        startIcon={<Calendar className="size-4.5" />}
                        className={outlineActionClass}
                      >
                        تمدید مدت
                      </Button>
                    ) : undefined
                  }
                />

                <PremiumStatusCard
                  title="نفرات"
                  subtitle="ظرفیت اعضای اکیپ"
                  icon={<Users className="size-5" />}
                  primaryValue={formatNumber(plan.activeMembers)}
                  secondaryValue={`از ${formatNumber(memberLimit)} نفر`}
                  progressPercent={clampPercent(
                    plan.activeMembers,
                    memberLimit,
                  )}
                  progressLabel="درصد ظرفیت استفاده‌شده اعضای اکیپ"
                  footnote={
                    freeMemberSlots > 0
                      ? `ظرفیت ${formatNumber(freeMemberSlots)} نفر دیگر خالی است`
                      : 'ظرفیت اعضای اکیپ تکمیل شده است'
                  }
                  action={
                    canManage ? (
                      <Button
                        type="button"
                        variant="outline"
                        tone="accent"
                        size="md"
                        radius="md"
                        onClick={() => handleOpenModal('members')}
                        startIcon={<Users className="size-4.5" />}
                        className={outlineActionClass}
                      >
                        افزایش ظرفیت
                      </Button>
                    ) : undefined
                  }
                />

                <PremiumStatusCard
                  title="همیار هوشمند"
                  subtitle="درخواست‌های باقی‌مانده"
                  icon={<Sparkles className="size-5" />}
                  primaryValue={formatNumber(hamyarRemaining)}
                  secondaryValue={`از ${formatNumber(hamyarTotal)} درخواست مانده`}
                  progressPercent={clampPercent(
                    hamyarRemaining,
                    Math.max(1, hamyarTotal),
                  )}
                  progressLabel="درصد درخواست‌های باقی‌مانده همیار هوشمند"
                  variant={isHamyarExhausted ? 'exhausted' : 'default'}
                  footnote={
                    isHamyarExhausted
                      ? 'درخواست‌ها تمام شده؛ برای ادامه‌ی استفاده از همیار، تمدید کن'
                      : `${formatNumber(hamyarUsed)} درخواست استفاده شده`
                  }
                  action={
                    canManage ? (
                      <Button
                        type="button"
                        variant={isHamyarExhausted ? 'default' : 'outline'}
                        tone="accent"
                        size="md"
                        radius="md"
                        onClick={() => handleOpenModal('hamyar')}
                        startIcon={<Sparkles className="size-4.5" />}
                        className={
                          isHamyarExhausted
                            ? 'w-full text-accent-80 hover:text-accent-80'
                            : outlineActionClass
                        }
                      >
                        {isHamyarExhausted
                          ? 'تمدید درخواست‌ها'
                          : 'افزودن درخواست'}
                      </Button>
                    ) : undefined
                  }
                />

                <PremiumStatusCard
                  title="فضای تصاویر"
                  subtitle="ظرفیت گالری اکیپ"
                  icon={<HardDrive className="size-5" />}
                  primaryValue={formatNumber(storageUsedMib)}
                  secondaryValue={`از ${formatMib(storageLimitMib)}`}
                  progressPercent={clampPercent(
                    storageUsedMib,
                    storageLimitMib,
                  )}
                  progressLabel="درصد فضای مصرف‌شده گالری اکیپ"
                  footnote={`${formatNumber(BASE_STORAGE_MIB)} رایگان + ${formatNumber(storagePurchasedMib)} خریداری‌شده · ${formatNumber(storageFreeMib)} آزاد`}
                  action={
                    canManage ? (
                      <Button
                        type="button"
                        variant="outline"
                        tone="accent"
                        size="md"
                        radius="md"
                        onClick={() => handleOpenModal('storage')}
                        startIcon={<ImageIcon className="size-4.5" />}
                        className={outlineActionClass}
                      >
                        افزایش فضا
                      </Button>
                    ) : undefined
                  }
                />
              </div>
            </div>

            {/* Aside: Action (Dong Expense) first, then collapsed History */}
            <aside className="flex flex-col gap-4 lg:sticky lg:top-0">
              <PremiumDongExpenseCard
                summary={paymentsQuery.data?.summary}
                isLoading={paymentsQuery.isLoading}
                canManage={canManage}
                ownerName={ownerName}
                onShareToDong={() => void handleShareToDong()}
                isSharing={shareMutation.isPending}
              />

              <PremiumPaymentsCard
                paymentsData={paymentsQuery.data}
                isLoading={paymentsQuery.isLoading}
                isError={paymentsQuery.isError}
                errorMessage={paymentsErrorMessage}
                onRetry={() => void paymentsQuery.refetch()}
              />
            </aside>
          </div>
        </div>
      )}

      {canManage && (
        <PremiumTopUpModal
          groupId={groupId}
          plan={plan}
          kind={activeModal}
          initialAmount={restoredAmount}
          isPurchasing={purchaseMutation.isPending}
          onPurchaseQuote={handlePurchaseQuote}
          onClose={handleCloseModal}
          onTopUpWallet={handleTopUpFromModal}
        />
      )}
    </>
  );
}
