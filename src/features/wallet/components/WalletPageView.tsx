import { lazy, Suspense, useState } from 'react';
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

export interface WalletPageViewProps {
  summary: WalletSummary;
  offers: WalletOffers | null;
  isLoadingOffers?: boolean;
  offersError?: string | null;
  onRetryOffers?: () => void;
  isPaying?: boolean;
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
  onPay,
}: WalletPageViewProps) {
  const [isTransactionsOpen, setIsTransactionsOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  const tokenRateToman = offers?.tokenRateToman ?? summary.tokenRateToman;
  const rateUpdatedAt = offers?.rateUpdatedAt ?? summary.rateUpdatedAt;

  return (
    <div className="flex w-full flex-col gap-4 pb-4">
      <WalletHeroCard
        balance={summary.balance}
        totalPurchased={summary.totalPurchased}
        totalSpent={summary.totalSpent}
        estimatedValueToman={summary.estimatedValueToman}
        onOpenTransactions={() => setIsTransactionsOpen(true)}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20.5rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <WalletTopUpCard
            offers={offers}
            isLoadingOffers={isLoadingOffers}
            offersError={offersError}
            onRetryOffers={onRetryOffers}
            isPaying={isPaying}
            onPay={onPay}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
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
