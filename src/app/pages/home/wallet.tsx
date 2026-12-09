import { useMemo, useState } from 'react';
import { toast } from '@/components/custom/toast';
import { useMyProfileQuery } from '@/features/profile/api/profile-api';
import { WalletPageView } from '@/features/wallet/components/WalletPageView';
import { DEFAULT_PROFILE_COMPLETION } from '@/features/wallet/constants';
import {
  INITIAL_WALLET_SUMMARY,
  MOCK_WALLET_TRANSACTIONS,
} from '@/features/wallet/mock-data';
import type { WalletTransaction } from '@/features/wallet/types';
import { useAuthStore } from '@/stores/auth-store';
import { formatNumber, toPersianDigits } from '@/utils/format';

export function Component() {
  const authUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const profileQuery = useMyProfileQuery({
    enabled: Boolean(authUser),
  });

  const [purchasedOffset, setPurchasedOffset] = useState(0);
  const [extraTransactions, setExtraTransactions] = useState<
    WalletTransaction[]
  >([]);
  const [isPaying, setIsPaying] = useState(false);

  const remoteProfile = profileQuery.data;

  const profileCompletion = useMemo(() => {
    if (!remoteProfile && !authUser) {
      return {
        completedSteps: DEFAULT_PROFILE_COMPLETION.completedSteps,
        totalSteps: DEFAULT_PROFILE_COMPLETION.totalSteps,
      };
    }

    const displayName =
      remoteProfile?.displayName ?? authUser?.displayName ?? '';
    const hasAvatar = Boolean(
      remoteProfile?.avatarAttachmentId ?? authUser?.avatarAttachmentId,
    );
    const hasVerifiedPhone = remoteProfile
      ? Boolean(remoteProfile.phone?.trim()) && remoteProfile.isPhoneVerified
      : Boolean(authUser?.phone?.trim());
    const hasEmail = remoteProfile
      ? Boolean(remoteProfile.email?.trim()) && remoteProfile.isEmailVerified
      : Boolean(authUser?.email?.trim());

    const steps = [
      displayName.trim().length >= 2,
      hasAvatar,
      hasVerifiedPhone,
      hasEmail,
      Boolean(remoteProfile?.isTelegramConnected),
    ];

    return {
      completedSteps: steps.filter(Boolean).length,
      totalSteps: steps.length,
    };
  }, [authUser, remoteProfile]);

  const baseBalance =
    remoteProfile?.walletBalance ??
    authUser?.wallet ??
    INITIAL_WALLET_SUMMARY.balance;

  const summary = useMemo(
    () => ({
      ...INITIAL_WALLET_SUMMARY,
      balance: baseBalance + (authUser ? 0 : purchasedOffset),
      totalPurchased: INITIAL_WALLET_SUMMARY.totalPurchased + purchasedOffset,
    }),
    [authUser, baseBalance, purchasedOffset],
  );

  const transactions = useMemo(
    () => [...extraTransactions, ...MOCK_WALLET_TRANSACTIONS],
    [extraTransactions],
  );

  const handlePay = ({
    tokens,
    amountToman,
  }: {
    tokens: number;
    amountToman: number;
  }) => {
    if (isPaying) return;
    setIsPaying(true);

    window.setTimeout(() => {
      setIsPaying(false);
      setPurchasedOffset((prev) => prev + tokens);

      if (authUser) {
        setUser({
          ...authUser,
          wallet: (authUser.wallet ?? 0) + tokens,
        });
      }

      const trackingCode = toPersianDigits(
        Math.floor(100000 + Math.random() * 900000),
      );
      const newTx: WalletTransaction = {
        id: `tx-local-${Date.now()}`,
        type: 'purchase',
        title: `خرید ${formatNumber(tokens)} توکن`,
        subtitle: `کد پیگیری ${trackingCode}`,
        dateLabel: 'هم‌اکنون',
        timeLabel: 'امروز',
        tokenDelta: tokens,
        status: 'success',
        paidAmountToman: amountToman,
      };
      setExtraTransactions((prev) => [newTx, ...prev]);

      toast.success(`${formatNumber(tokens)} توکن به کیف پول شما اضافه شد`, {
        description: `مبلغ ${formatNumber(amountToman)} تومان با موفقیت ثبت شد.`,
      });
    }, 650);
  };

  return (
    <WalletPageView
      summary={summary}
      transactions={transactions}
      profileCompletedSteps={profileCompletion.completedSteps}
      profileTotalSteps={profileCompletion.totalSteps}
      isPaying={isPaying}
      onPay={handlePay}
    />
  );
}
