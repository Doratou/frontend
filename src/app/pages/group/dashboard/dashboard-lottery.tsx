import { useState } from 'react';
import { LoaderPinwheel, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { LotteryCreateDialog } from '@/features/lottery/components/lottery-create-dialog';
import { LotteryResultSummary } from '@/features/lottery/components/lottery-details-card';
import { LotteryEmptyState } from '@/features/lottery/components/lottery-empty-state';
import { LotterySectionCard } from '@/features/lottery/components/lottery-section-card';
import { LotteryWheelCard } from '@/features/lottery/components/lottery-wheel-card';
import { useActiveLottery } from '@/features/lottery/hooks/use-active-lottery';
import { useLotteryHistory } from '@/features/lottery/hooks/use-lottery-history';
import { useLotteryMembers } from '@/features/lottery/hooks/use-lottery-members';
import {
  resolveOptionProfiles,
  toHistoryEntries,
} from '@/features/lottery/utils';
import { DashboardCard, DashboardMessage } from './dashboard-card';

export function DashboardLottery({
  groupId,
  isActive,
}: {
  groupId: string;
  isActive: boolean;
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const active = useActiveLottery(groupId);
  const history = useLotteryHistory(groupId);
  const members = useLotteryMembers(groupId);
  const draft = active.data && resolveOptionProfiles(active.data, members.data);
  const latest = toHistoryEntries(
    history.data?.slice(0, 1) ?? [],
    members.data,
  )[0];

  return (
    <DashboardCard
      title="قرعه‌کشی"
      icon={LoaderPinwheel}
      iconClassName="bg-secondary-10 text-secondary-70"
      to="lottery"
      linkLabel="همه"
    >
      <div className="flex flex-1 flex-col gap-2 *:flex-1">
        {draft ? (
          <LotteryWheelCard
            preview
            title={draft.title}
            options={draft.options}
            summary={
              latest && (
                <LotteryResultSummary
                  label="برندهٔ آخرین قرعه‌کشی"
                  centered
                  winner={latest.winner}
                />
              )
            }
          >
            <Button
              asChild
              variant="ghost"
              className="min-h-10 w-full rounded-none bg-secondary-10/75 text-xs font-bold text-secondary-80 hover:bg-secondary-10"
            >
              <Link to="lottery">مشاهده قرعه‌کشی آماده</Link>
            </Button>
          </LotteryWheelCard>
        ) : active.isPending || active.isError ? (
          <DashboardMessage
            pending={active.isPending}
            retry={active.isError ? () => void active.refetch() : undefined}
          >
            دریافت قرعه‌کشی آماده انجام نشد.
          </DashboardMessage>
        ) : latest ? (
          <LotterySectionCard title={latest.title}>
            <LotteryResultSummary
              label="برندهٔ آخرین قرعه‌کشی"
              centered
              winner={latest.winner}
            />
            {isActive && (
              <Button
                tone="secondary"
                className="mt-auto"
                endIcon={<Plus className="size-4" />}
                onClick={() => setCreateOpen(true)}
              >
                ساخت قرعه‌کشی جدید
              </Button>
            )}
          </LotterySectionCard>
        ) : (
          <>
            {(history.isPending || history.isError) && (
              <DashboardMessage
                pending={history.isPending}
                retry={
                  history.isError ? () => void history.refetch() : undefined
                }
              >
                دریافت تاریخچهٔ قرعه‌کشی انجام نشد.
              </DashboardMessage>
            )}
            {history.isSuccess && (
              <LotteryEmptyState
                compact
                disabled={!isActive}
                onCreate={() => setCreateOpen(true)}
              />
            )}
          </>
        )}
      </div>
      {createOpen && (
        <LotteryCreateDialog
          open={isActive && !draft}
          onOpenChange={setCreateOpen}
          groupId={groupId}
          members={members.data}
          membersStatus={members.status}
        />
      )}
    </DashboardCard>
  );
}
