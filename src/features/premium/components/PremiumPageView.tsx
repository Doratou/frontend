import { useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { Crown } from 'lucide-react';
import { ErrorState } from '@/components/custom/error-state';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { useGroupId } from '@/hooks/use-group-id';
import type { WalletReturnState } from '@/lib/wallet-navigation';
import { getPremiumErrorMessage } from '../api/premium-error';
import { useGroupPlan } from '../hooks/use-group-plan';
import { PremiumActiveSection } from './PremiumActiveSection';
import { PremiumNormalMemberSection } from './PremiumNormalMemberSection';
import { PremiumNormalOwnerSection } from './PremiumNormalOwnerSection';

export interface PremiumPageViewProps {
  groupTitle?: string;
  ownerName?: string;
}

export function PremiumPageView({
  groupTitle = 'اکیپ',
  ownerName = 'مالک اکیپ',
}: PremiumPageViewProps) {
  const groupId = useGroupId();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const planQuery = useGroupPlan(groupId);
  const shouldOpenRenew = searchParams.get('renew') === '1';

  useEffect(() => {
    if (shouldOpenRenew && planQuery.data) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('renew');
      setSearchParams(nextParams, { replace: true });
    }
  }, [shouldOpenRenew, planQuery.data, searchParams, setSearchParams]);

  const handleTopUpWallet = (neededTokens?: number) => {
    const returnState: WalletReturnState = {
      returnTo: location.pathname,
      neededTokens: neededTokens && neededTokens > 0 ? neededTokens : undefined,
      groupTitle,
    };
    void navigate('/home/wallet', { state: returnState });
  };

  return (
    <div className="flex w-full flex-col gap-4 pb-6">
      <GroupPageHeader title="پریمیوم" logo={<Crown className="size-6" />} />

      <div className="w-full rounded-2xl border border-secondary-70 bg-white p-4 sm:p-6">
        {planQuery.isLoading ? (
          <div
            aria-busy="true"
            aria-label="در حال بارگذاری اطلاعات پریمیوم"
            className="flex flex-col gap-4 lg:flex-row"
          >
            <div className="flex flex-1 flex-col gap-4">
              <Skeleton className="h-32 w-full rounded-2xl" />
              <Skeleton className="h-80 w-full rounded-2xl" />
              <Skeleton className="h-48 w-full rounded-2xl" />
            </div>
            <div className="flex w-full shrink-0 flex-col gap-4 lg:w-96 xl:w-110.5">
              <Skeleton className="h-96 w-full rounded-2xl" />
              <Skeleton className="h-52 w-full rounded-2xl" />
            </div>
          </div>
        ) : planQuery.isError || !planQuery.data ? (
          <ErrorState
            error={planQuery.error}
            title="دریافت اطلاعات پلن پریمیوم انجام نشد"
            description={getPremiumErrorMessage(
              planQuery.error,
              'دریافت اطلاعات پلن پریمیوم انجام نشد.',
            )}
            onRetry={() => void planQuery.refetch()}
            isRetrying={planQuery.isRefetching}
          />
        ) : planQuery.data.plan === 'PREMIUM' ? (
          <PremiumActiveSection
            groupId={groupId}
            groupTitle={groupTitle}
            ownerName={ownerName}
            plan={planQuery.data}
            onTopUpWallet={handleTopUpWallet}
            initialModal={
              shouldOpenRenew &&
              planQuery.data.canManage &&
              planQuery.data.status === 'ACTIVE'
                ? 'duration'
                : null
            }
          />
        ) : planQuery.data.canManage && planQuery.data.status === 'ACTIVE' ? (
          <PremiumNormalOwnerSection
            groupId={groupId}
            groupTitle={groupTitle}
            plan={planQuery.data}
            onTopUpWallet={handleTopUpWallet}
          />
        ) : (
          <PremiumNormalMemberSection
            groupTitle={groupTitle}
            ownerName={ownerName}
            status={planQuery.data.status}
          />
        )}
      </div>
    </div>
  );
}
