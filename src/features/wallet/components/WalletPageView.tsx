import { lazy, Suspense, useState } from 'react';
import { DEFAULT_PROFILE_COMPLETION } from '../constants';
import type { WalletSummary, WalletTransaction } from '../types';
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
  transactions: readonly WalletTransaction[];
  profileCompletedSteps?: number;
  profileTotalSteps?: number;
  isPaying?: boolean;
  onPay: (payload: {
    tokens: number;
    amountToman: number;
    pricePerTokenToman: number;
  }) => void;
}

export function WalletPageView({
  summary,
  transactions,
  profileCompletedSteps = DEFAULT_PROFILE_COMPLETION.completedSteps,
  profileTotalSteps = DEFAULT_PROFILE_COMPLETION.totalSteps,
  isPaying = false,
  onPay,
}: WalletPageViewProps) {
  const [isTransactionsOpen, setIsTransactionsOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  return (
    <div className="flex w-full flex-col gap-4 pb-4">
      <WalletHeroCard
        balance={summary.balance}
        totalPurchased={summary.totalPurchased}
        totalSpent={summary.totalSpent}
        tokenRateToman={summary.tokenRateToman}
        onOpenTransactions={() => setIsTransactionsOpen(true)}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20.5rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <WalletTopUpCard
            tokenRateToman={summary.tokenRateToman}
            isPaying={isPaying}
            onPay={onPay}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <WalletTokenValueCard
            balance={summary.balance}
            tokenRateToman={summary.tokenRateToman}
            rateUpdatedAt={summary.rateUpdatedAt}
          />
          <WalletFreeTokensCard
            completedSteps={profileCompletedSteps}
            totalSteps={profileTotalSteps}
            giftTokens={DEFAULT_PROFILE_COMPLETION.giftTokens}
          />
          <WalletSupportCard onOpenSupport={() => setIsSupportOpen(true)} />
        </div>
      </div>

      {isTransactionsOpen && (
        <Suspense fallback={null}>
          <WalletTransactionsDialog
            open={isTransactionsOpen}
            onOpenChange={setIsTransactionsOpen}
            transactions={transactions}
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
