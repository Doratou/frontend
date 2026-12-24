import { useState } from 'react';
import { BarChart2, Plus } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { ErrorState } from '@/components/custom/error-state';
import { UnderlineTabs } from '@/components/custom/underline-tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import { useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { useGroupId } from '@/hooks/use-group-id';
import { usePolls } from '@/features/poll/hooks/use-polls';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { CreatePollDialog } from './create-poll-dialog';
import { PollCard } from './poll-card';
import type { Poll } from '@/features/poll/types';

const gridClass = 'grid gap-4 md:grid-cols-2 xl:grid-cols-3';

function PollSection({
  title,
  polls,
  dotClass,
}: {
  title: string;
  polls: Poll[];
  dotClass: string;
}) {
  if (polls.length === 0) return null;
  return (
    <section className="flex flex-col gap-4">
      <h2 className="flex items-center gap-2 text-heading-6 text-primary-80">
        <span
          aria-hidden="true"
          className={cn('size-2 rounded-full', dotClass)}
        />
        {title}
      </h2>
      <div className={gridClass}>
        {polls.map((poll) => (
          <PollCard key={poll.id} poll={poll} />
        ))}
      </div>
    </section>
  );
}

function PollListSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="sr-only">
        در حال بارگذاری…
      </p>
      <div className={gridClass}>
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-56 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function PollListView() {
  'use memo';

  const groupId = useGroupId();
  const admin = useGroupAdminMode();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [mobileStatusTab, setMobileStatusTab] = useState<'active' | 'closed'>(
    'active',
  );
  const { data, isPending, isError, error, refetch, isRefetching } =
    usePolls(groupId);

  const activePolls = data?.filter((poll) => poll.status === 'active') ?? [];
  const closedPolls = data?.filter((poll) => poll.status === 'closed') ?? [];
  const mobilePolls = mobileStatusTab === 'active' ? activePolls : closedPolls;

  return (
    // p-4 is the mobile page margin; from md up the layout provides its own spacing.
    <div className="flex flex-col gap-3 p-4 md:p-0">
      <GroupPageHeader
        title="نظرسنجی"
        logo={<BarChart2 className="size-5" />}
        action={admin ? null : (
          <Button
            tone="secondary"
            radius="md"
            endIcon={<Plus className="size-4" />}
            onClick={() => setIsCreateOpen(true)}
            className="shrink-0 max-sm:w-8.75 max-sm:gap-0 max-sm:px-0"
          >
            <span className="max-sm:sr-only">نظرسنجی جدید</span>
          </Button>
        )}
      />

      <div className="flex flex-col gap-4 md:gap-8 md:rounded-3xl md:border md:border-secondary-60 md:p-6">
        {isPending ? (
          <PollListSkeleton />
        ) : isError ? (
          <ErrorState
            error={error}
            onRetry={() => void refetch()}
            isRetrying={isRefetching}
          />
        ) : data.length === 0 ? (
          <EmptyState
            title="هنوز نظرسنجی‌ای ساخته نشده"
            description={admin ? undefined : 'با ساخت اولین نظرسنجی، نظر اعضای اکیپ را بپرسید.'}
            action={!admin && (
              <Button tone="secondary" onClick={() => setIsCreateOpen(true)}>
                نظرسنجی جدید
              </Button>
            )}
          />
        ) : (
          <>
            {/* Mobile Switcher: Active vs Closed (< sm) */}
            <div className="-mt-2 flex flex-col gap-3 sm:hidden">
              <div className="-mx-4">
                <UnderlineTabs
                  options={[
                    {
                      id: 'active',
                      label: `نظرسنجی‌های فعال (${formatNumber(activePolls.length)})`,
                    },
                    {
                      id: 'closed',
                      label: `پایان‌یافته (${formatNumber(closedPolls.length)})`,
                    },
                  ]}
                  value={mobileStatusTab}
                  onChange={setMobileStatusTab}
                  ariaLabel="وضعیت نظرسنجی‌ها"
                />
              </div>

              {mobilePolls.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-neutral-20 py-8 text-center text-caption text-neutral-60">
                  {mobileStatusTab === 'active'
                    ? 'در حال حاضر نظرسنجی فعالی وجود ندارد.'
                    : 'هنوز نظرسنجی پایان‌یافته‌ای وجود ندارد.'}
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {mobilePolls.map((poll) => (
                    <PollCard key={poll.id} poll={poll} />
                  ))}
                </div>
              )}
            </div>

            {/* Desktop Stacked Sections (>= sm) */}
            <div className="hidden sm:flex sm:flex-col sm:gap-8">
              <PollSection
                title="نظرسنجی‌های فعال"
                polls={activePolls}
                dotClass="bg-secondary-50"
              />
              <PollSection
                title="نظرسنجی‌های تمام شده"
                polls={closedPolls}
                dotClass="bg-neutral-50"
              />
            </div>
          </>
        )}
      </div>

      <CreatePollDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </div>
  );
}
