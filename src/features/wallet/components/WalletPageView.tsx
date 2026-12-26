import { lazy, Suspense, useState } from 'react';
import { ArrowRight, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/format';
import type { WalletOffers, WalletSummary } from '../types';
import { WalletHeroCard } from './WalletHeroCard';
import {
  WalletFreeTokensCard,
  WalletSupportCard,
  WalletTokenValueCard,
} from './WalletSidebarCards';
import { WalletTopUpCard } from './WalletTopUpCard';

const WalletTransactionsDialog = lazy(() =>
  import('./WalletTransactionsDialog').then((m) => ({
    default: m.WalletTransactionsDialog,
  })),
);

const WalletSupportDialog = lazy(() =>
  import('./WalletSupportDialog').then((m) => ({
    default: m.WalletSupportDialog,
  })),
);

export interface WalletReturnContext {
  neededTokens?: number;
  groupTitle?: string;
  onReturn: () => void;
}

export interface WalletPageViewProps {
  summary: WalletSummary;
  offers: WalletOffers | null;
  isLoadingOffers?: boolean;
  offersError?: string | null;
  onRetryOffers?: () => void;
  isPaying?: boolean;
  returnContext?: WalletReturnContext | null;
  onPay: (payload: {
    packageId?: string;
    tokenAmount?: number;
    expectedAmountToman: number;
    tokens: number;
  }) => void;
}

export function WalletPageView({
  summary,
  offers,
  isLoadingOffers = false,
  offersError = null,
  onRetryOffers,
  isPaying = false,
  returnContext = null,
  onPay,
}: WalletPageViewProps) {
  'use memo';

  const [isTransactionsOpen, setIsTransactionsOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  const tokenRateToman = offers?.tokenRateToman ?? summary.tokenRateToman;
  const rateUpdatedAt = offers?.rateUpdatedAt ?? summary.rateUpdatedAt;

  return (
    <div className="flex w-full flex-col gap-3 pb-2 sm:gap-4 sm:pb-4">
      {returnContext && (
        <div className="flex flex-col gap-3 rounded-2xl border border-accent-30 bg-accent-10 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-40 text-accent-80"
            >
              <Crown className="size-5" />
            </span>
            <div className="min-w-0 text-right">
              <p className="text-button-md text-accent-80">
                {returnContext.neededTokens && returnContext.neededTokens > 0
                  ? `برای پریمیوم${returnContext.groupTitle ? ` «${returnContext.groupTitle}»` : ''} حداقل ${formatNumber(returnContext.neededTokens)} توکن دیگر نیاز دارید`
                  : `بازگشت به بخش پریمیوم${returnContext.groupTitle ? ` «${returnContext.groupTitle}»` : ''}`}
              </p>
              <p className="text-caption text-neutral-70">
                پس از افزایش موجودی به‌طور خودکار به صفحهٔ پریمیوم برمی‌گردید.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            tone="accent"
            size="md"
            radius="md"
            onClick={returnContext.onReturn}
            startIcon={<ArrowRight className="size-4" />}
            className="shrink-0 bg-white text-accent-80 hover:bg-accent-20/40"
          >
            بازگشت به پریمیوم
          </Button>
        </div>
      )}

      <WalletHeroCard
        balance={summary.balance}
        totalPurchased={summary.totalPurchased}
        totalSpent={summary.totalSpent}
        estimatedValueToman={summary.estimatedValueToman}
        onOpenTransactions={() => setIsTransactionsOpen(true)}
      />

      <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_20.5rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <WalletTopUpCard
            offers={offers}
            isLoadingOffers={isLoadingOffers}
            offersError={offersError}
            onRetryOffers={onRetryOffers}
            isPaying={isPaying}
            suggestedTokens={returnContext?.neededTokens}
            onPay={onPay}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
          <WalletTokenValueCard
            tokenRateToman={tokenRateToman}
            rateUpdatedAt={rateUpdatedAt}
          />
          <WalletFreeTokensCard
            completedSteps={summary.profileCompletion.completedSteps}
            totalSteps={summary.profileCompletion.totalSteps}
            giftTokens={summary.profileCompletion.rewardTokens}
            rewardGranted={summary.profileCompletion.rewardGranted}
          />
          <WalletSupportCard onOpenSupport={() => setIsSupportOpen(true)} />
        </div>
      </div>

      {isTransactionsOpen && (
        <Suspense fallback={null}>
          <WalletTransactionsDialog
            open={isTransactionsOpen}
            onOpenChange={setIsTransactionsOpen}
          />
        </Suspense>
      )}

      {isSupportOpen && (
        <Suspense fallback={null}>
          <WalletSupportDialog
            open={isSupportOpen}
            onOpenChange={setIsSupportOpen}
          />
        </Suspense>
      )}
    </div>
  );
}
