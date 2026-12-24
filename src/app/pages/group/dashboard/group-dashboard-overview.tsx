import { useChecklist } from '@/features/checklist/api/get-checklist';
import { usePolls } from '@/features/poll/hooks/use-polls';
import { DashboardChecklist } from './dashboard-checklist';
import { DashboardFinance } from './dashboard-finance';
import { DashboardGallery } from './dashboard-gallery';
import { DashboardLottery } from './dashboard-lottery';
import { DashboardPoll } from './dashboard-poll';

export function GroupDashboardOverview({
  groupId,
  groupName,
  viewerUserId,
  isActive,
}: {
  groupId: string;
  groupName: string;
  viewerUserId: string;
  isActive: boolean;
}) {
  'use memo';

  const checklist = useChecklist(groupId, viewerUserId);
  const polls = usePolls(groupId);

  return (
    <div className="@container px-4 pb-4 md:px-0">
      <div className="grid gap-4">
        <div className="grid min-w-0 gap-4 @min-[48rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <DashboardFinance groupId={groupId} groupName={groupName} />
          <DashboardChecklist checklist={checklist} />
        </div>
        <div className="grid min-w-0 gap-4 @min-[48rem]:grid-cols-2">
          <DashboardPoll polls={polls} />
          <DashboardLottery groupId={groupId} isActive={isActive} />
        </div>
        <DashboardGallery groupId={groupId} />
      </div>
    </div>
  );
}
