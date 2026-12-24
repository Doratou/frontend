import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useContext, useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { ErrorState } from '@/components/custom/error-state';
import { UnderlineTabs } from '@/components/custom/underline-tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { GroupAdminModeration, useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { useGroupId } from '@/hooks/use-group-id';
import { useMediaQuery } from '@/hooks/use-media-query';
import { apiClient } from '@/lib/api/client';
import { groupApiPath } from '@/lib/api/group-path';
import { formatNumber } from '@/utils/format';
import { LotteryCreateDialog } from '@/features/lottery/components/lottery-create-dialog';
import { LotteryDetailsDialog } from '@/features/lottery/components/lottery-details-dialog';
import { LotteryEmptyState } from '@/features/lottery/components/lottery-empty-state';
import { LotteryFrame } from '@/features/lottery/components/lottery-frame';
import { LotteryHistory } from '@/features/lottery/components/lottery-history';
import { LotteryPageHeader } from '@/features/lottery/components/lottery-page-header';
import { LotteryStage } from '@/features/lottery/components/lottery-stage';
import type { LotteryDraft } from '@/features/lottery/draft';
import { useActiveLottery } from '@/features/lottery/hooks/use-active-lottery';
import { useLotteryDetail } from '@/features/lottery/hooks/use-lottery-detail';
import { useLotteryDraftBuilder } from '@/features/lottery/hooks/use-lottery-draft-builder';
import { useLotteryHistory } from '@/features/lottery/hooks/use-lottery-history';
import { useLotteryMembers } from '@/features/lottery/hooks/use-lottery-members';
import type { Lottery } from '@/features/lottery/types';
import {
  buildDirectory,
  collectProfileIds,
  mergeProfiles,
  pickStageLottery,
  resolveOptionProfiles,
  toHistoryEntries,
} from '@/features/lottery/utils';
import { useUserProfiles } from '@/hooks/use-user-profiles';

interface LotteryViewProps {
  // Values the create dialog opens with as soon as the page is ready (for example
  // a lottery built from a poll). Read once; ignored while the group already has
  // an unexecuted lottery.
  initialDraft?: LotteryDraft | null;
  // Called after a lottery was created from that initial draft.
  onCreatedFromDraft?: (lottery: Lottery) => void;
}

export function LotteryView({
  initialDraft = null,
  onCreatedFromDraft,
}: LotteryViewProps) {
  // The shared hook throws for an invalid route, so the group is always known here.
  const groupId = useGroupId();

  return (
    <LotteryContent
      groupId={groupId}
      initialDraft={initialDraft}
      onCreatedFromDraft={onCreatedFromDraft}
    />
  );
}

interface LotteryContentProps extends LotteryViewProps {
  groupId: string;
}

function LotteryContent({
  groupId,
  initialDraft = null,
  onCreatedFromDraft,
}: LotteryContentProps) {
  'use memo';

  const admin = useGroupAdminMode();
  const canModerate = useContext(GroupAdminModeration);
  const queryClient = useQueryClient();
  const [deleteDraft, setDeleteDraft] = useState(false);
  const removeDraft = useMutation({
    mutationFn: (id: string) => apiClient.delete(`${groupApiPath(groupId, true)}/draws/${encodeURIComponent(id)}`),
    onSuccess: () => {
      setDeleteDraft(false);
      void queryClient.invalidateQueries({ queryKey: ['admin-groups'] });
    },
  });
  const activeQuery = useActiveLottery(groupId);
  const historyQuery = useLotteryHistory(groupId);
  const membersQuery = useLotteryMembers(groupId);
  const draftBuilder = useLotteryDraftBuilder(groupId);
  // A lottery that must stay on stage regardless of the queries: the one just
  // created, and the one just drawn (its result stays visible after the refresh
  // moves it from "waiting" to the history table).
  const [pinned, setPinned] = useState<Lottery | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  // The pending draft is dropped as soon as the dialog is closed or dismissed.
  const [draft, setDraft] = useState<LotteryDraft | null>(initialDraft);
  const [isFromInitialDraft, setIsFromInitialDraft] = useState(
    initialDraft !== null,
  );
  // The form only reads its starting values when it is created, so a draft that
  // arrives later (from "create again") needs a fresh dialog: the key changes.
  const [draftKey, setDraftKey] = useState(0);
  // The history row whose details dialog is open.
  const [detailId, setDetailId] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'active' | 'history'>('active');
  const isDesktop = useMediaQuery('(min-width: 40rem)');
  const detailQuery = useLotteryDetail(groupId, detailId);

  const groupMembers = membersQuery.data;
  const knownMemberUserIds = useMemo(
    () => new Set(groupMembers.map((m) => m.id)),
    [groupMembers],
  );
  const rawStage = useMemo(
    () => pickStageLottery(pinned, activeQuery.data ?? null),
    [pinned, activeQuery.data],
  );

  // Active members already arrive with resolved avatars from the shared group
  // cache; only fetch individual profiles for non-members (e.g. past winners).
  const profileIds = useMemo(
    () =>
      membersQuery.status !== 'success'
        ? []
        : collectProfileIds(
            [rawStage, detailQuery.data ?? null],
            historyQuery.data ?? [],
            knownMemberUserIds,
          ),
    [
      membersQuery.status,
      rawStage,
      detailQuery.data,
      historyQuery.data,
      knownMemberUserIds,
    ],
  );
  const profiles = useUserProfiles(profileIds);

  const members = useMemo(
    () => mergeProfiles(groupMembers, profiles),
    [groupMembers, profiles],
  );
  const directory = useMemo(
    () => buildDirectory(members, profiles),
    [members, profiles],
  );

  const stageLottery = useMemo(
    () => (rawStage ? resolveOptionProfiles(rawStage, directory) : null),
    [rawStage, directory],
  );
  const history = useMemo(
    () => toHistoryEntries(historyQuery.data ?? [], directory),
    [historyQuery.data, directory],
  );
  const detailLottery = useMemo(
    () =>
      detailQuery.data
        ? resolveOptionProfiles(detailQuery.data, directory)
        : null,
    [detailQuery.data, directory],
  );
  const detailEntry = history.find((entry) => entry.id === detailId) ?? null;

  // A group can only have one draft at a time, so creating is blocked until
  // the current one has been run.
  const hasDraft = stageLottery?.status === 'draft';
  const isCheckingDraft = pinned === null && activeQuery.isPending;
  // The create dialog opens by itself for a pending draft, once it is known that
  // the group has no unexecuted lottery, no fetch error, and no finished spin on screen.
  const isDraftOpen =
    isFromInitialDraft &&
    draft !== null &&
    pinned === null &&
    !isCheckingDraft &&
    !activeQuery.isError &&
    !hasDraft;
  const openCreate = () => setIsCreateOpen(true);
  const handleCreateOpenChange = (next: boolean) => {
    setIsCreateOpen(next);
    if (!next) {
      setDraft(null);
      setIsFromInitialDraft(false);
    }
  };

  // "Create again": the old lottery stays in the history; its title and options
  // become the starting values of a new one that can still be edited.
  const handleCreateAgain = (lotteryId: string) => {
    void draftBuilder.build(lotteryId, directory).then((next) => {
      if (next === null) return;
      setIsFromInitialDraft(false);
      setDraft(next);
      setDraftKey((key) => key + 1);
      setIsCreateOpen(true);
    });
  };

  let stage;
  if (isCheckingDraft) {
    stage = (
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  } else if (pinned === null && activeQuery.isError) {
    stage = (
      <ErrorState
        error={activeQuery.error}
        onRetry={() => void activeQuery.refetch()}
        isRetrying={activeQuery.isRefetching}
      />
    );
  } else if (stageLottery) {
    stage = (
      <LotteryStage
        key={stageLottery.id}
        lottery={stageLottery}
        groupId={groupId}
        onBusyChange={setIsLocked}
        onFinished={setPinned}
      />
    );
  } else {
    stage = admin ? <p className="p-4">قرعه‌کشی فعالی ثبت نشده است.</p> : <LotteryEmptyState disabled={isLocked} onCreate={openCreate} />;
  }

  let historySection;
  if (historyQuery.isPending) {
    historySection = (
      <LotteryFrame>
        <Skeleton className="h-56 rounded-2xl" />
      </LotteryFrame>
    );
  } else if (historyQuery.isError && historyQuery.data === undefined) {
    historySection = (
      <LotteryFrame>
        <ErrorState
          error={historyQuery.error}
          title="دریافت تاریخچه انجام نشد"
          onRetry={() => void historyQuery.refetch()}
          isRetrying={historyQuery.isRefetching}
        />
      </LotteryFrame>
    );
  } else {
    historySection = (
      <LotteryHistory
        entries={history}
        hasMore={historyQuery.hasNextPage}
        isLoadingMore={historyQuery.isFetchingNextPage}
        onLoadMore={() => void historyQuery.fetchNextPage()}
        onShowDetails={setDetailId}
        onCreateAgain={handleCreateAgain}
        creatingAgainId={draftBuilder.pendingId}
        createAgainDisabled={admin || isLocked || isCheckingDraft || hasDraft}
        createAgainDisabledReason={
          hasDraft ? 'ابتدا قرعه‌کشی فعلی را اجرا کنید.' : undefined
        }
      />
    );
  }

  return (
    // p-4 is the mobile page margin; from md up the layout provides its own spacing.
    <div
      className={`flex flex-col gap-3 p-4 md:p-0 ${
        !isDesktop ? 'h-full min-h-0' : ''
      }`}
    >
      <LotteryPageHeader
        disabled={isLocked || isCheckingDraft || hasDraft}
        disabledReason={
          hasDraft ? 'ابتدا قرعه‌کشی فعلی را اجرا کنید.' : undefined
        }
        onCreate={admin ? undefined : openCreate}
      />
      {admin && canModerate && activeQuery.data?.canDelete && (
        <Button variant="outline" className="self-start" onClick={() => setDeleteDraft(true)}>حذف قرعه‌کشی پیش‌نویس</Button>
      )}
      {removeDraft.isError && <ErrorState error={removeDraft.error} />}
      <ConfirmDialog
        open={deleteDraft}
        onOpenChange={(open) => { if (!open && !removeDraft.isPending) setDeleteDraft(false); }}
        title="حذف قرعه‌کشی پیش‌نویس"
        description="پیش‌نویس قرعه‌کشی از اکیپ حذف می‌شود."
        confirmLabel="حذف پیش‌نویس"
        tone="danger"
        isLoading={removeDraft.isPending}
        onConfirm={() => {
          if (admin && canModerate && activeQuery.data?.canDelete && !removeDraft.isPending) removeDraft.mutate(activeQuery.data.id);
        }}
      />
      {draft !== null && hasDraft && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-warning-30 bg-warning-10 p-3 text-paragraph-sm text-warning-60"
        >
          <p>
            برای ساخت قرعه‌کشی از روی نظرسنجی، ابتدا قرعه‌کشی فعلی اکیپ را اجرا
            کنید.
          </p>
          <Button
            variant="ghost"
            onClick={() => {
              setDraft(null);
              setIsFromInitialDraft(false);
            }}
          >
            بستن
          </Button>
        </div>
      )}
      {isDesktop ? (
        <>
          <LotteryFrame>{stage}</LotteryFrame>
          {historySection}
        </>
      ) : (
        <div className="-mt-2 flex min-h-0 flex-1 flex-col gap-3">
          <div className="-mx-4">
            <UnderlineTabs
              options={[
                { id: 'active', label: 'قرعه‌کشی فعال' },
                {
                  id: 'history',
                  label: `تاریخچه (${formatNumber(history.length)})`,
                },
              ]}
              value={mobileTab}
              onChange={setMobileTab}
              ariaLabel="بخش‌های قرعه‌کشی"
            />
          </div>
          {mobileTab === 'active' ? (
            <LotteryFrame className="min-h-0 flex-1 overflow-y-auto">
              {stage}
            </LotteryFrame>
          ) : (
            historySection
          )}
        </div>
      )}
      <LotteryCreateDialog
        key={draftKey}
        open={isCreateOpen || isDraftOpen}
        onOpenChange={handleCreateOpenChange}
        groupId={groupId}
        members={members}
        membersStatus={membersQuery.status}
        draft={draft}
        onCreated={(lottery) => {
          setPinned(lottery);
          setMobileTab('active');
          if (isFromInitialDraft) {
            setIsFromInitialDraft(false);
            onCreatedFromDraft?.(lottery);
          }
        }}
      />
      <LotteryDetailsDialog
        open={detailId !== null}
        onOpenChange={(open) => {
          if (!open) setDetailId(null);
        }}
        entry={detailEntry}
        lottery={detailLottery}
        isLoading={detailQuery.isPending && detailId !== null}
        isError={detailQuery.isError}
        onRetry={() => void detailQuery.refetch()}
      />
    </div>
  );
}
