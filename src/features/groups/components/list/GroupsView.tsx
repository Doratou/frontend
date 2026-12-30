import { canTransition } from '@/lib/view-transition';
import { useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Check, ChevronDown, ListFilter, Plus, Users } from 'lucide-react';
import { useNavigate } from 'react-router';
import { EmptyState } from '@/components/custom/empty-state';
import { ErrorState } from '@/components/custom/error-state';
import { PageLoading } from '@/components/custom/page-loading';
import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  mapArchivedFiltersToQuery,
  mapSortOptionToBackend,
} from '@/features/groups/api/contracts';
import { useGroups } from '@/features/groups/api/get-groups';
import { useDirectInvites } from '@/features/groups/api/get-invitations';
import {
  useCloneGroup,
  useCreateGroup,
  useRespondInvite,
} from '@/features/groups/hooks/use-group-mutations';
import { groupSettingsQueryOptions } from '@/features/groups/hooks/use-group-settings';
import { GROUP_TITLE_MAX_LENGTH } from '@/features/groups/constants';
import {
  DEFAULT_ARCHIVED_FILTERS,
  type ArchivedFilterState,
  type ArchivedSortOption,
  type GroupFilterTab,
  type GroupInvitation,
  type GroupItem,
} from '@/features/groups/types';
import {
  type GroupEntryMode,
  type GroupEntryPreview,
  type PortalOrigin,
  useGroupEntryStore,
} from '@/stores/group-entry-store';
import { jalaliParts } from '@/lib/persian-date';
import { cn } from '@/lib/utils';
import { toPersianDigits } from '@/utils/format';
import { ArchivedToolbar } from './ArchivedToolbar';
import {
  CreateGroupDialog,
  type CreateGroupFormValues,
  type CreateGroupSubmitPayload,
} from './CreateGroupDialog';
import { GroupCard } from './GroupCard';
import { GroupInvitationCard } from './GroupInvitationCard';

const ARCHIVED_PAGE_SIZE = 6;

interface SectionHeaderProps {
  dotClassName: string;
  title: string;
  subtitle?: string;
  countLabel: string;
}

function SectionHeader({
  dotClassName,
  title,
  subtitle,
  countLabel,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn('size-2.5 shrink-0 rounded-full', dotClassName)}
          />
          <h2 className="text-heading-5 text-primary-80">{title}</h2>
        </div>

        <span className="inline-flex h-7 shrink-0 items-center rounded-full border border-neutral-20 bg-primary-10 px-3 text-caption font-medium text-primary-70">
          {countLabel}
        </span>
      </div>

      {subtitle && (
        <p className="text-caption leading-5 text-neutral-60 sm:pr-4.5">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function GroupsView() {
  'use memo';

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const beginEntry = useGroupEntryStore((state) => state.beginEntry);

  const [activeTab, setActiveTab] = useState<GroupFilterTab>('ALL');
  const [archivedFilters, setArchivedFilters] = useState<ArchivedFilterState>(
    DEFAULT_ARCHIVED_FILTERS,
  );
  const [archivedSort, setArchivedSort] =
    useState<ArchivedSortOption>('newest_trip');
  const [archivedLimit, setArchivedLimit] = useState(ARCHIVED_PAGE_SIZE);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [cloneSourceGroupId, setCloneSourceGroupId] = useState<string | null>(
    null,
  );
  const [createInitialValues, setCreateInitialValues] =
    useState<Partial<CreateGroupFormValues> | null>(null);

  const invitesQuery = useDirectInvites();
  const activeQuery = useGroups({ status: 'ACTIVE', limit: 100 });
  const settlingQuery = useGroups({ status: 'SETTLING', limit: 100 });
  const archivedQuery = useGroups({
    status: 'CLOSED',
    page: 1,
    limit: archivedLimit,
    ...mapArchivedFiltersToQuery(archivedFilters),
    sort_by: mapSortOptionToBackend(archivedSort),
  });

  const createGroupMutation = useCreateGroup();
  const cloneGroupMutation = useCloneGroup();
  const respondInviteMutation = useRespondInvite();

  const invitations = invitesQuery.data ?? [];
  const activeGroups = activeQuery.data?.items ?? [];
  const settlingGroups = settlingQuery.data?.items ?? [];
  const archivedGroups = useMemo(
    () => archivedQuery.data?.items ?? [],
    [archivedQuery.data?.items],
  );

  const activeTotal = activeQuery.data?.total ?? 0;
  const settlingTotal = settlingQuery.data?.total ?? 0;
  const archivedTotal = archivedQuery.data?.total ?? 0;
  const allTotal = activeTotal + settlingTotal + archivedTotal;

  const hasMoreArchived = archivedGroups.length < archivedTotal;
  const hasArchivedFilters =
    archivedFilters.plan !== 'ALL' ||
    archivedFilters.role !== 'ALL' ||
    archivedFilters.year !== 'ALL';

  const availableYears = useMemo(() => {
    const currentYear = jalaliParts(new Date()).year;
    const baseYears = [currentYear, currentYear - 1, currentYear - 2];
    const fromData = archivedGroups.map((g) => g.tripYear);
    return Array.from(new Set([...baseYears, ...fromData])).sort(
      (a, b) => b - a,
    );
  }, [archivedGroups]);

  const tabOptions = useMemo<SegmentedOption<GroupFilterTab>[]>(
    () => [
      { id: 'ALL', label: `همه (${toPersianDigits(allTotal)})` },
      { id: 'ACTIVE', label: `فعال (${toPersianDigits(activeTotal)})` },
      {
        id: 'SETTLING',
        label: `در حال تسویه (${toPersianDigits(settlingTotal)})`,
      },
      {
        id: 'ARCHIVED',
        label: `آرشیو شده (${toPersianDigits(archivedTotal)})`,
      },
    ],
    [allTotal, activeTotal, settlingTotal, archivedTotal],
  );

  const isInitialLoading = activeQuery.isLoading || settlingQuery.isLoading;
  const isArchivedUpdating = archivedQuery.isFetching;

  const firstError =
    activeQuery.error ??
    settlingQuery.error ??
    archivedQuery.error ??
    invitesQuery.error;

  const handleRetryAll = () => {
    void invitesQuery.refetch();
    void activeQuery.refetch();
    void settlingQuery.refetch();
    void archivedQuery.refetch();
  };

  const respondingInviteRef = useRef(false);

  const handleRespondInvitation = (
    invitation: GroupInvitation,
    response: 'ACCEPTED' | 'REJECTED',
  ) => {
    if (respondInviteMutation.isPending || respondingInviteRef.current) return;
    respondingInviteRef.current = true;
    respondInviteMutation.mutate(
      {
        inviteId: invitation.id,
        groupName: invitation.groupName,
        response,
      },
      {
        onSettled: () => {
          respondingInviteRef.current = false;
        },
      },
    );
  };

  const handleAcceptInvitation = (invitation: GroupInvitation) => {
    handleRespondInvitation(invitation, 'ACCEPTED');
  };

  const handleRejectInvitation = (invitation: GroupInvitation) => {
    handleRespondInvitation(invitation, 'REJECTED');
  };

  const handleOpenCreate = () => {
    setCloneSourceGroupId(null);
    setCreateInitialValues(null);
    setCreateDialogOpen(true);
  };

  const handleCreateSimilar = (group: GroupItem) => {
    const suffix = ' (جدید)';
    const maxBaseLength = GROUP_TITLE_MAX_LENGTH - suffix.length;
    const baseTitle = group.title.trim().slice(0, maxBaseLength).trimEnd();
    setCloneSourceGroupId(group.id);
    setCreateInitialValues({
      title: baseTitle
        ? `${baseTitle}${suffix}`
        : group.title.trim().slice(0, GROUP_TITLE_MAX_LENGTH),
      description:
        group.description === 'بدون توضیحات' ? '' : group.description,
    });
    setCreateDialogOpen(true);
  };

  const handleSubmitDialog = async (payload: CreateGroupSubmitPayload) => {
    if (cloneSourceGroupId) {
      await cloneGroupMutation.mutateAsync({
        sourceGroupId: cloneSourceGroupId,
        title: payload.title,
        description: payload.description || undefined,
      });
      return;
    }

    await createGroupMutation.mutateAsync({
      title: payload.title,
      description: payload.description || undefined,
      coverFile: payload.coverFile,
      invitedUserIds: payload.invitedFriendIds,
    });
  };

  const handlePrepareEnterGroup = (group: GroupItem) => {
    void queryClient.prefetchQuery(
      groupSettingsQueryOptions(group.id, queryClient),
    );
  };

  const startWorldEntry = (
    group: GroupItem,
    mode: GroupEntryMode,
    origin?: PortalOrigin,
  ) => {
    handlePrepareEnterGroup(group);
    const preview: GroupEntryPreview = {
      id: group.id,
      title: group.title,
      description: group.description,
      plan: group.plan,
      status: group.status,
      memberCount: group.memberCount,
      photoSrc: group.photoSrc,
      coverAttachmentId: group.coverAttachmentId,
      bannerSrc: group.bannerSrc,
      creatorName: group.creator.name,
      creatorAvatarSrc: group.creator.avatarSrc,
      dateRangeLabel: group.dateRangeLabel,
    };
    beginEntry({
      group: preview,
      mode,
      origin,
      commitNavigation: () => {
        void navigate(`/group/${group.id}`, {
          viewTransition: canTransition(),
          state: { entryPreview: preview },
        });
      },
    });
  };

  const handleEnterGroup = (group: GroupItem, origin?: PortalOrigin) => {
    startWorldEntry(group, 'enter', origin);
  };

  const handlePayDebts = (group: GroupItem, origin?: PortalOrigin) => {
    startWorldEntry(group, 'settle', origin);
  };

  const handleReviewMemories = (group: GroupItem, origin?: PortalOrigin) => {
    startWorldEntry(group, 'memories', origin);
  };

  const handleFiltersChange = (next: ArchivedFilterState) => {
    setArchivedFilters(next);
    setArchivedLimit(ARCHIVED_PAGE_SIZE);
  };

  if (isInitialLoading) {
    return (
      <div className="flex w-full flex-col rounded-2xl border border-primary-70 bg-white p-6 sm:rounded-3xl">
        <PageLoading />
      </div>
    );
  }

  if (firstError && allTotal === 0) {
    return (
      <div className="flex w-full flex-col rounded-2xl border border-primary-70 bg-white p-6 sm:rounded-3xl">
        <ErrorState
          title="دریافت اطلاعات اکیپ‌ها انجام نشد"
          error={firstError}
          onRetry={handleRetryAll}
        />
      </div>
    );
  }

  return (
    <div className="@container flex w-full flex-col gap-5 sm:gap-6 md:rounded-3xl md:border md:border-primary-70 md:bg-white md:p-6">
      {/* Top Action & Filter Tabs Bar */}
      <div className="flex items-center justify-between gap-2.5">
        <Button
          type="button"
          tone="primary"
          size="md"
          radius="lg"
          onClick={handleOpenCreate}
          endIcon={<Plus className="size-4" aria-hidden="true" />}
          className="order-2 h-10 w-auto shrink-0 justify-center px-3.5 text-button-sm font-bold @2xl:px-4"
        >
          ایجاد اکیپ جدید
        </Button>

        {/* Mobile Filter Dropdown */}
        <div className="order-1 flex @2xl:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="فیلتر وضعیت اکیپ‌ها"
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg! border border-primary-30 bg-white px-3 text-button-sm font-bold text-primary-80 shadow-2xs transition-colors hover:bg-primary-10/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ListFilter
                className="size-4 shrink-0 text-primary-60"
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">
                {tabOptions.find((opt) => opt.id === activeTab)?.label ?? 'همه'}
              </span>
              <ChevronDown
                className="size-4 shrink-0 text-neutral-50"
                aria-hidden="true"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 rounded-2xl border-primary-30/80 p-1.5 shadow-xl">
              {tabOptions.map((option) => {
                const isSelected = option.id === activeTab;
                return (
                  <DropdownMenuItem
                    key={option.id}
                    onClick={() => setActiveTab(option.id)}
                    className={
                      isSelected
                        ? 'min-h-11 justify-between rounded-xl bg-primary-10 px-3.5 py-2.5 text-sm font-bold text-primary-80'
                        : 'min-h-11 justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-neutral-70'
                    }
                  >
                    <span>{option.label}</span>
                    {isSelected ? (
                      <Check
                        className="size-4 shrink-0 text-primary-70"
                        aria-hidden="true"
                      />
                    ) : null}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Desktop Segmented Switch */}
        <SegmentedSwitch
          options={tabOptions}
          value={activeTab}
          onChange={setActiveTab}
          tone="primary"
          mobileLayout="wrap"
          ariaLabel="فیلتر وضعیت اکیپ‌ها"
          className="hidden @2xl:order-1 @2xl:inline-flex @2xl:w-auto"
        />
      </div>

      {/* 1. Invitations Section */}
      {activeTab === 'ALL' && invitations.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeader
            dotClassName="bg-accent-40"
            title="دعوت‌های شما"
            countLabel={`${toPersianDigits(invitations.length)} دعوت`}
          />
          <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
            {invitations.map((invitation) => (
              <GroupInvitationCard
                key={invitation.id}
                invitation={invitation}
                isBusy={
                  respondInviteMutation.isPending &&
                  respondInviteMutation.variables?.inviteId === invitation.id
                }
                onAccept={handleAcceptInvitation}
                onReject={handleRejectInvitation}
              />
            ))}
          </div>
        </section>
      )}

      {/* 2. Active Groups Section */}
      {(activeTab === 'ALL' || activeTab === 'ACTIVE') && (
        <section className="flex flex-col gap-3">
          <SectionHeader
            dotClassName="bg-secondary-60"
            title="اکیپ‌های فعال"
            countLabel={`${toPersianDigits(activeTotal)} اکیپ`}
          />
          {activeGroups.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
              {activeGroups.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  onEnterGroup={handleEnterGroup}
                  onPayDebts={handlePayDebts}
                  onReviewMemories={handleReviewMemories}
                  onCreateSimilar={handleCreateSimilar}
                  onPrepareEnterGroup={handlePrepareEnterGroup}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Users className="size-6" aria-hidden="true" />}
              title="هنوز اکیپ فعالی ندارید"
              description="یک اکیپ جدید بسازید و دوستانتان را دعوت کنید."
            />
          )}
        </section>
      )}

      {/* 3. Settling Groups Section */}
      {(activeTab === 'ALL' || activeTab === 'SETTLING') && (
        <section className="flex flex-col gap-3">
          <SectionHeader
            dotClassName="bg-info-40"
            title="اکیپ‌های در حال تسویه"
            subtitle="در این مرحله فقط پرداخت دنگ‌ها ممکن است؛ پس از تسویهٔ همه، اکیپ آرشیو می‌شود."
            countLabel={`${toPersianDigits(settlingTotal)} اکیپ`}
          />
          {settlingGroups.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
              {settlingGroups.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  onEnterGroup={handleEnterGroup}
                  onPayDebts={handlePayDebts}
                  onReviewMemories={handleReviewMemories}
                  onCreateSimilar={handleCreateSimilar}
                  onPrepareEnterGroup={handlePrepareEnterGroup}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Users className="size-6" aria-hidden="true" />}
              title="اکیپی در حال تسویه نیست"
              description="همه دنگ‌های شما تسویه شده‌اند."
            />
          )}
        </section>
      )}

      {/* 4. Archived Groups Section */}
      {(activeTab === 'ALL' || activeTab === 'ARCHIVED') && (
        <section className="flex flex-col gap-3">
          <SectionHeader
            dotClassName="bg-primary-40"
            title="اکیپ‌های آرشیو شده"
            countLabel={`${toPersianDigits(archivedTotal)} اکیپ`}
          />

          <ArchivedToolbar
            visibleCount={archivedGroups.length}
            totalFilteredCount={archivedTotal}
            totalArchivedCount={archivedTotal}
            filters={archivedFilters}
            onFiltersChange={handleFiltersChange}
            sortBy={archivedSort}
            onSortChange={setArchivedSort}
            availableYears={availableYears}
          />

          {archivedQuery.isLoading && archivedGroups.length === 0 ? (
            <PageLoading />
          ) : archivedGroups.length > 0 ? (
            <>
              <div
                className={cn(
                  'grid grid-cols-1 gap-4 transition-opacity @2xl:grid-cols-2 @5xl:grid-cols-3',
                  isArchivedUpdating && 'opacity-60',
                )}
              >
                {archivedGroups.map((group) => (
                  <GroupCard
                    key={group.id}
                    group={group}
                    onEnterGroup={handleEnterGroup}
                    onPayDebts={handlePayDebts}
                    onReviewMemories={handleReviewMemories}
                    onCreateSimilar={handleCreateSimilar}
                    onPrepareEnterGroup={handlePrepareEnterGroup}
                  />
                ))}
              </div>

              {hasMoreArchived && (
                <div className="flex justify-center pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    tone="primary"
                    size="lg"
                    radius="lg"
                    onClick={() =>
                      setArchivedLimit((c) => c + ARCHIVED_PAGE_SIZE)
                    }
                    endIcon={
                      <ChevronDown className="size-4" aria-hidden="true" />
                    }
                    className="w-full justify-center border-neutral-30 bg-white text-primary-80 hover:bg-primary-10 md:w-auto"
                  >
                    نمایش اکیپ‌های بیشتر
                  </Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={<Users className="size-6" aria-hidden="true" />}
              title={
                hasArchivedFilters
                  ? 'اکیپی با این فیلترها پیدا نشد'
                  : 'هنوز اکیپ آرشیو شده‌ای ندارید'
              }
              description={
                hasArchivedFilters
                  ? 'فیلترهای انتخاب‌شده را تغییر دهید یا پاک کنید.'
                  : 'اکیپ‌هایی که به پایان برسند و تسویه شوند به این بخش منتقل می‌شوند.'
              }
            />
          )}
        </section>
      )}

      {/* Create / Clone Group Modal */}
      <CreateGroupDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        initialValues={createInitialValues}
        isCloning={Boolean(cloneSourceGroupId)}
        isPending={
          createGroupMutation.isPending || cloneGroupMutation.isPending
        }
        onCreate={handleSubmitDialog}
      />
    </div>
  );
}
