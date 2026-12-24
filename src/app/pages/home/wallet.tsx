import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { ErrorState } from '@/components/custom/error-state';
import { PageLoading } from '@/components/custom/page-loading';
import { toast } from '@/components/custom/toast';
import { profileKeys } from '@/features/profile/api/query-keys';
import { walletKeys } from '@/features/wallet/api/query-keys';
import {
  usePurchaseTokensMutation,
  useWalletOffersQuery,
  useWalletSummaryQuery,
} from '@/features/wallet/api/wallet-api';
import {
  getWalletErrorCode,
  getWalletErrorMessage,
} from '@/features/wallet/api/wallet-error';
import { WalletPageView } from '@/features/wallet/components/WalletPageView';
import {
  mapWalletOffersDto,
  mapWalletSummaryDto,
} from '@/features/wallet/mappers';
import { createIdempotencyKey } from '@/lib/api/idempotency';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { parseWalletReturnState } from '@/lib/wallet-navigation';
import { useAuthStore } from '@/stores/auth-store';
import { formatNumber } from '@/utils/format';

export function Component() {
  'use memo';

  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();
  const authUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const returnState = useMemo(
    () => parseWalletReturnState(location.state),
    [location.state],
  );
  const [purchasedTowardReturn, setPurchasedTowardReturn] = useState(0);
  const remainingNeededTokens =
    returnState?.neededTokens !== undefined
      ? Math.max(0, returnState.neededTokens - purchasedTowardReturn)
      : undefined;

  const summaryQuery = useWalletSummaryQuery({
    enabled: Boolean(authUser),
  });
  const offersQuery = useWalletOffersQuery({
    enabled: Boolean(authUser),
  });
  const purchaseMutation = usePurchaseTokensMutation();

  const summary = useMemo(
    () => (summaryQuery.data ? mapWalletSummaryDto(summaryQuery.data) : null),
    [summaryQuery.data],
  );

  const offers = useMemo(
    () => (offersQuery.data ? mapWalletOffersDto(offersQuery.data) : null),
    [offersQuery.data],
  );

  useEffect(() => {
    if (!summaryQuery.data) return;
    const current = useAuthStore.getState().user;
    if (!current || (current.wallet ?? 0) === summaryQuery.data.wallet) return;
    setUser({
      ...current,
      wallet: summaryQuery.data.wallet,
    });
  }, [summaryQuery.data, setUser]);

  const handlePay = ({
    packageId,
    tokenAmount,
    expectedAmountToman,
    tokens,
  }: {
    packageId?: string;
    tokenAmount?: number;
    expectedAmountToman: number;
    tokens: number;
  }) => {
    if (purchaseMutation.isPending) return;

    purchaseMutation.mutate(
      {
        packageId,
        tokenAmount,
        expectedAmountToman,
        idempotencyKey: createIdempotencyKey('wallet'),
      },
      {
        onSuccess: (result) => {
          const current = useAuthStore.getState().user;
          if (current) {
            setUser({
              ...current,
              wallet: result.balance_after,
            });
          }
          void queryClient.invalidateQueries({ queryKey: profileKeys.me() });

          if (result.status === 'SUCCEEDED') {
            void queryClient.invalidateQueries({
              queryKey: ROOT_QUERY_KEYS.premium,
            });
            toast.success(
              `${formatNumber(result.token_delta)} توکن به کیف پول شما اضافه شد`,
              {
                description: result.tracking_code
                  ? `کد پیگیری: ${result.tracking_code}`
                  : `مبلغ ${formatNumber(result.amount_toman ?? expectedAmountToman)} تومان ثبت شد.`,
              },
            );

            if (returnState) {
              const nextPurchased = purchasedTowardReturn + result.token_delta;
              setPurchasedTowardReturn(nextPurchased);
              const targetNeeded = returnState.neededTokens ?? 1;
              if (nextPurchased >= targetNeeded) {
                void navigate(returnState.returnTo, { replace: true });
              }
            }
          } else {
            toast.error('پرداخت ناموفق بود', {
              description: result.tracking_code
                ? `سفارش ${formatNumber(tokens)} توکن انجام نشد (کد پیگیری: ${result.tracking_code}).`
                : 'موجودی توکن شما تغییر نکرد. می‌توانید دوباره تلاش کنید.',
            });
          }
        },
        onError: (error) => {
          const code = getWalletErrorCode(error);
          if (code === 'WALLET_PRICE_CHANGED') {
            toast.warning('نرخ توکن تغییر کرده است', {
              description:
                'قیمت‌های جدید دریافت شدند؛ لطفاً مبلغ تازه را بررسی و دوباره پرداخت کنید.',
            });
            void queryClient.invalidateQueries({
              queryKey: walletKeys.offers(),
            });
            void queryClient.invalidateQueries({
              queryKey: walletKeys.summary(),
            });
            return;
          }

          toast.error('خطا در ثبت پرداخت', {
            description: getWalletErrorMessage(
              error,
              'پرداخت انجام نشد. لطفاً دوباره تلاش کنید.',
            ),
          });
        },
      },
    );
  };

  if (summaryQuery.isLoading) {
    return <PageLoading />;
  }

  if (summaryQuery.isError || !summary) {
    return (
      <ErrorState
        error={summaryQuery.error}
        title="خطا در دریافت اطلاعات کیف پول"
        description={getWalletErrorMessage(summaryQuery.error)}
        onRetry={() => {
          void summaryQuery.refetch();
          void offersQuery.refetch();
        }}
      />
    );
  }

  const offersError = offersQuery.isError
    ? getWalletErrorMessage(
        offersQuery.error,
        'دریافت بسته‌های توکن با خطا مواجه شد.',
      )
    : null;

  return (
    <WalletPageView
      summary={summary}
      offers={offers}
      isLoadingOffers={offersQuery.isLoading}
      offersError={offersError}
      onRetryOffers={() => void offersQuery.refetch()}
      isPaying={purchaseMutation.isPending}
      returnContext={
        returnState
          ? {
              neededTokens: remainingNeededTokens,
              groupTitle: returnState.groupTitle,
              onReturn: () => void navigate(returnState.returnTo),
            }
          : null
      }
      onPay={handlePay}
    />
  );
}
