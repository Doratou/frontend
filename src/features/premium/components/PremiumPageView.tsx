import { useEffect, useState } from 'react';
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
import { PremiumInfoDialog } from './PremiumInfoDialog';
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
  const [isInfoOpen, setIsInfoOpen] = useState(false);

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

  const handleBackToDashboard = () => {
    void navigate(`/group/${encodeURIComponent(groupId)}`);
  };

  return (
    <>
      <div className="flex w-full flex-col gap-3.5 px-3 pt-2.5 pb-6 sm:gap-4 sm:px-4 md:pt-1 xl:px-0 xl:pt-0">
        <GroupPageHeader title="پریمیوم" logo={<Crown className="size-6" />} />

        {planQuery.isLoading ? (
          <div
            aria-busy="true"
            aria-label="در حال بارگذاری اطلاعات پریمیوم"
            className="flex flex-col gap-4"
          >
            <Skeleton className="h-36 w-full rounded-2xl" />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_25rem]">
              <Skeleton className="h-84 w-full rounded-2xl" />
              <Skeleton className="h-96 w-full rounded-2xl" />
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
            onOpenInfo={() => setIsInfoOpen(true)}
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
            onOpenInfo={() => setIsInfoOpen(true)}
          />
        ) : (
          <PremiumNormalMemberSection
            groupTitle={groupTitle}
            ownerName={ownerName}
            status={planQuery.data.status}
            onBackToDashboard={handleBackToDashboard}
            onOpenInfo={() => setIsInfoOpen(true)}
          />
        )}
      </div>

      <PremiumInfoDialog
        open={isInfoOpen}
        onOpenChange={setIsInfoOpen}
        isPremiumActive={planQuery.data?.plan === 'PREMIUM'}
      />
    </>
  );
}
