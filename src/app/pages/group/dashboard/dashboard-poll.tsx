import { ChartNoAxesColumnIncreasing } from 'lucide-react';
import { PollCard } from '@/features/poll/components/poll-card';
import type { usePolls } from '@/features/poll/hooks/use-polls';
import { DashboardCard, DashboardMessage } from './dashboard-card';

export function DashboardPoll({
  polls,
}: {
  polls: ReturnType<typeof usePolls>;
}) {
  const poll =
    polls.data?.find((item) => item.status === 'active') ?? polls.data?.[0];

  return (
    <DashboardCard
      title="نظرسنجی"
      icon={ChartNoAxesColumnIncreasing}
      iconClassName="bg-primary-10 text-primary-70"
      to="poll"
      linkLabel="همه"
    >
      <div className="flex flex-1 flex-col [&>*]:flex-1">
        {poll ? (
          <PollCard key={poll.id} poll={poll} />
        ) : (
          <DashboardMessage
            pending={polls.isPending}
            retry={polls.isError ? () => void polls.refetch() : undefined}
          >
            {polls.isError
              ? 'دریافت نظرسنجی‌ها انجام نشد.'
              : 'هنوز نظرسنجی‌ای ثبت نشده است.'}
          </DashboardMessage>
        )}
      </div>
    </DashboardCard>
  );
}
