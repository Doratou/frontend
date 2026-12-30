import { canTransition } from '@/lib/view-transition';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuthStore } from '@/stores/auth-store';
import { useGroupEntryStore } from '@/stores/group-entry-store';
import {
  CreateGroupDialog,
  type CreateGroupSubmitPayload,
} from '@/features/groups/components/list/CreateGroupDialog';
import { useGroups } from '@/features/groups/api/get-groups';
import { useDirectInvites } from '@/features/groups/api/get-invitations';
import {
  useCreateGroup,
  useRespondInvite,
} from '@/features/groups/hooks/use-group-mutations';
import type { GroupItem } from '@/features/groups/types';
import { useFriendRequests } from '@/features/friends/api/get-friend-requests';
import { formatRequestTime } from '@/features/friends/format';
import { useFriendRequestActions } from '@/features/friends/hooks/use-friend-request-actions';
import {
  useMarkAllNotificationsRead,
  useNotificationsInfiniteQuery,
  useUnreadNotificationsCount,
} from '@/features/notifications/hooks/use-notifications';
import { useMyProfileQuery } from '@/features/profile/api/profile-api';
import { useWalletSummaryQuery } from '@/features/wallet/api/wallet-api';
import { getAttachmentDownloadUrl } from '@/lib/api/attachments';
import { DashboardFriendRequestsCard } from '@/features/dashboard/components/DashboardFriendRequestsCard';
import {
  DashboardGroupInvitesCard,
  type DashboardGroupInvitePreview,
} from '@/features/dashboard/components/DashboardGroupInvitesCard';
import { DashboardGroupsCard } from '@/features/dashboard/components/DashboardGroupsCard';
import { DashboardHeroBanner } from '@/features/dashboard/components/DashboardHeroBanner';
import { DashboardMobileSummary } from '@/features/dashboard/components/DashboardMobileSummary';
import { DashboardNotificationsCard } from '@/features/dashboard/components/DashboardNotificationsCard';
import { DashboardProfileCompletionCard } from '@/features/dashboard/components/DashboardProfileCompletionCard';
import { DashboardTelegramBanner } from '@/features/dashboard/components/DashboardTelegramBanner';
import { DashboardWalletCard } from '@/features/dashboard/components/DashboardWalletCard';
import { extractFirstName } from '@/features/dashboard/utils';
import { ResolvedDashboardGroupTile } from './dashboard-group-tile';

const TELEGRAM_BANNER_DISMISSED_KEY =
  'dorato:dashboard:telegram-banner-dismissed';
const MAX_DASHBOARD_GROUPS = 6;
const MAX_DASHBOARD_REQUESTS = 4;
const MAX_DASHBOARD_NOTIFICATIONS = 4;

function readTelegramBannerDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(TELEGRAM_BANNER_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

export function Component() {
  'use memo';

  const navigate = useNavigate();
  const authUser = useAuthStore((state) => state.user);
  const accessToken = useAuthStore(
    (state) => state.tokens?.accessToken ?? null,
  );
  const beginEntry = useGroupEntryStore((state) => state.beginEntry);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [telegramDismissed, setTelegramDismissed] = useState(
    readTelegramBannerDismissed,
  );

  const profileQuery = useMyProfileQuery({ enabled: Boolean(authUser) });
  const walletQuery = useWalletSummaryQuery({ enabled: Boolean(authUser) });
  const activeGroupsQuery = useGroups({
    status: 'ACTIVE',
    limit: MAX_DASHBOARD_GROUPS,
  });
  const settlingGroupsQuery = useGroups({
    status: 'SETTLING',
    limit: MAX_DASHBOARD_GROUPS,
  });
  const friendRequestsQuery = useFriendRequests('incoming');
  const friendRequestActions = useFriendRequestActions();
  const notificationsQuery = useNotificationsInfiniteQuery({
    enabled: Boolean(accessToken),
  });
  const unreadCountQuery = useUnreadNotificationsCount(
    undefined,
    Boolean(accessToken),
  );
  const markAllReadMutation = useMarkAllNotificationsRead();
  const createGroupMutation = useCreateGroup();
  const invitesQuery = useDirectInvites();
  const respondInviteMutation = useRespondInvite();
  const [respondingInvite, setRespondingInvite] = useState<{
    id: string;
    action: 'ACCEPTED' | 'REJECTED';
  } | null>(null);

  const remoteProfile = profileQuery.data;
  const walletSummary = walletQuery.data;

  const displayName =
    remoteProfile?.displayName || authUser?.displayName || 'دوست عزیز';
  const firstName = extractFirstName(displayName);

  const walletBalance =
    walletSummary?.wallet ??
    remoteProfile?.walletBalance ??
    authUser?.wallet ??
    0;

  const isTelegramConnected =
    walletSummary?.profile_completion.steps.telegram_connected ??
    remoteProfile?.isTelegramConnected ??
    false;

  const fallbackCompletedSteps = [
    displayName.trim().length >= 2 && displayName !== 'دوست عزیز',
    Boolean(remoteProfile?.avatarAttachmentId ?? authUser?.avatarAttachmentId),
    Boolean(
      (remoteProfile?.email?.trim() ?? authUser?.email?.trim()) &&
      remoteProfile?.isEmailVerified,
    ),
    Boolean(
      (remoteProfile?.phone?.trim() ?? authUser?.phone?.trim()) &&
      remoteProfile?.isPhoneVerified,
    ),
    Boolean(remoteProfile?.isTelegramConnected),
    Boolean(remoteProfile?.cardNumber ?? authUser?.cardNumber),
  ].filter(Boolean).length;

  const completionCompleted =
    walletSummary?.profile_completion.completed_steps ?? fallbackCompletedSteps;
  const completionTotal = walletSummary?.profile_completion.total_steps ?? 6;
  const completionRewardTokens =
    walletSummary?.profile_completion.reward_tokens ?? 3;

  const combinedGroups = useMemo(() => {
    const active = activeGroupsQuery.data?.items ?? [];
    const settling = settlingGroupsQuery.data?.items ?? [];
    const seen = new Set<string>();
    const result: GroupItem[] = [];
    for (const item of [...active, ...settling]) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      result.push(item);
      if (result.length >= MAX_DASHBOARD_GROUPS) break;
    }
    return result;
  }, [activeGroupsQuery.data?.items, settlingGroupsQuery.data?.items]);

  const incomingRequests = useMemo(
    () => friendRequestsQuery.data ?? [],
    [friendRequestsQuery.data],
  );
  const visibleRequests = useMemo(
    () =>
      incomingRequests
        .filter((req) => !friendRequestActions.isDismissed(req.id))
        .slice(0, MAX_DASHBOARD_REQUESTS)
        .map((req) => {
          const busy = friendRequestActions.getBusyAction(req.id);
          const settled = friendRequestActions.getSettledAction(req.id);
          const avatarAttachmentId = req.user.avatarAttachmentId
            ? String(req.user.avatarAttachmentId)
            : null;
          return {
            id: req.id,
            name: req.user.name,
            avatarUrl: req.user.avatarUrl ?? null,
            fallbackAvatarUrl: avatarAttachmentId
              ? getAttachmentDownloadUrl(avatarAttachmentId)
              : null,
            dateLabel: formatRequestTime(req.createdAt),
            busyAction: busy === 'accept' || busy === 'reject' ? busy : null,
            settledAction:
              settled === 'accept' || settled === 'reject' ? settled : null,
          };
        }),
    [friendRequestActions, incomingRequests],
  );

  const notificationPreviews = useMemo(
    () =>
      notificationsQuery.items
        .slice(0, MAX_DASHBOARD_NOTIFICATIONS)
        .map((item) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          createdAt: item.createdAt,
          unread: item.unread,
          href: `/home/notification?id=${encodeURIComponent(item.id)}`,
        })),
    [notificationsQuery.items],
  );

  const unreadNotificationsCount =
    unreadCountQuery.data?.unreadCount ??
    notificationsQuery.latestUnreadCount ??
    0;
  const hasUnreadNotifications = unreadNotificationsCount > 0;

  const handleDismissTelegram = () => {
    setTelegramDismissed(true);
    try {
      window.localStorage.setItem(TELEGRAM_BANNER_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage errors.
    }
  };

  const handleOpenGroup = (group: GroupItem) => {
    const started = beginEntry({
      group: {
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
      },
      mode: 'enter',
      commitNavigation: () => {
        void navigate(`/group/${group.id}`, {
          viewTransition: canTransition(),
        });
      },
    });
    if (!started) {
      void navigate(`/group/${group.id}`, { viewTransition: canTransition() });
    }
  };

  const handleSubmitCreateGroup = async (payload: CreateGroupSubmitPayload) => {
    await createGroupMutation.mutateAsync({
      title: payload.title,
      description: payload.description || undefined,
      coverFile: payload.coverFile,
      invitedUserIds: payload.invitedFriendIds,
    });
  };

  const handleRespondInvite = (
    invite: DashboardGroupInvitePreview,
    response: 'ACCEPTED' | 'REJECTED',
  ) => {
    if (respondInviteMutation.isPending) return;
    setRespondingInvite({ id: invite.id, action: response });
    respondInviteMutation.mutate(
      {
        inviteId: invite.id,
        groupName: invite.groupName,
        response,
      },
      {
        onSettled: () => setRespondingInvite(null),
      },
    );
  };

  const invitationPreviews: DashboardGroupInvitePreview[] = useMemo(
    () =>
      (invitesQuery.data ?? []).map((invite) => ({
        id: invite.id,
        groupName: invite.groupName,
        inviterName: invite.inviterName,
        photoSrc: invite.photoSrc,
        memberCount: invite.memberCount,
        invitedAtLabel: invite.invitedAtLabel,
      })),
    [invitesQuery.data],
  );

  const showTelegramBanner = !isTelegramConnected && !telegramDismissed;

  return (
    <div className="flex w-full flex-col gap-3.5 pb-4 sm:gap-4">
      <DashboardHeroBanner
        firstName={firstName}
        onCreateGroup={() => setCreateDialogOpen(true)}
        onJoinGroup={() => void navigate('/home/groups')}
      />

      {showTelegramBanner && (
        <DashboardTelegramBanner
          onConnect={() => void navigate('/home/profile?section=telegram')}
          onDismiss={handleDismissTelegram}
        />
      )}

      {/* Mobile compact summary: Wallet + Profile Completion (or wide Wallet) + Notifications & Requests tiles */}
      <DashboardMobileSummary
        balance={walletBalance}
        tokenPriceToman={walletSummary?.token_price_toman ?? null}
        completedCount={completionCompleted}
        totalCount={completionTotal}
        unreadNotificationsCount={unreadNotificationsCount}
        incomingRequestsCount={incomingRequests.length}
        requestAvatars={visibleRequests.map((req) => ({
          id: req.id,
          name: req.name,
          avatarUrl: req.avatarUrl,
          fallbackAvatarUrl: req.fallbackAvatarUrl,
        }))}
        onIncreaseTokens={() => void navigate('/home/wallet')}
      />

      {/* Two-column layout: wide primary column (right/start) + 22.5rem rail (left/end) */}
      <div className="grid grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:items-stretch">
        {/* Desktop left/end narrow rail: Wallet + equal-height Friend Requests & Group Invites */}
        <div className="hidden min-w-0 flex-col gap-3.5 sm:gap-4 lg:col-start-2 lg:row-start-1 lg:flex">
          <div className="shrink-0">
            <DashboardWalletCard
              balance={walletBalance}
              tokenPriceToman={walletSummary?.token_price_toman ?? null}
              onIncreaseTokens={() => void navigate('/home/wallet')}
            />
          </div>

          <div className="flex flex-1 flex-col">
            <DashboardFriendRequestsCard
              requests={visibleRequests}
              total={incomingRequests.length}
              isLoading={friendRequestsQuery.isPending}
              isError={friendRequestsQuery.isError}
              onRetry={() => void friendRequestsQuery.refetch()}
              onAccept={friendRequestActions.accept}
              onReject={friendRequestActions.reject}
            />
          </div>

          <div className="flex flex-1 flex-col">
            <DashboardGroupInvitesCard
              compact
              invitations={invitationPreviews}
              isLoading={invitesQuery.isLoading}
              isError={invitesQuery.isError}
              onRetry={() => void invitesQuery.refetch()}
              respondingInviteId={respondingInvite?.id ?? null}
              respondingAction={respondingInvite?.action ?? null}
              onAccept={(invite) => handleRespondInvite(invite, 'ACCEPTED')}
              onReject={(invite) => handleRespondInvite(invite, 'REJECTED')}
            />
          </div>
        </div>

        {/* Right/start wide primary column: Profile Completion + My Ekips + Notifications */}
        <div className="flex min-w-0 flex-col gap-3.5 sm:gap-4 lg:col-start-1 lg:row-start-1">
          {completionCompleted < completionTotal && (
            <div className="hidden lg:block">
              <DashboardProfileCompletionCard
                completedCount={completionCompleted}
                totalCount={completionTotal}
                rewardTokens={completionRewardTokens}
              />
            </div>
          )}

          <DashboardGroupsCard
            isLoading={
              activeGroupsQuery.isLoading || settlingGroupsQuery.isLoading
            }
            isError={
              activeGroupsQuery.isError &&
              settlingGroupsQuery.isError &&
              combinedGroups.length === 0
            }
            isEmpty={combinedGroups.length === 0}
            onRetry={() => {
              void activeGroupsQuery.refetch();
              void settlingGroupsQuery.refetch();
            }}
            onCreateGroup={() => setCreateDialogOpen(true)}
          >
            {combinedGroups.map((group) => (
              <ResolvedDashboardGroupTile
                key={group.id}
                group={group}
                onOpen={handleOpenGroup}
              />
            ))}
          </DashboardGroupsCard>

          {/* Mobile placement for Group Invites */}
          <div className="lg:hidden">
            <DashboardGroupInvitesCard
              invitations={invitationPreviews}
              isLoading={invitesQuery.isLoading}
              isError={invitesQuery.isError}
              onRetry={() => void invitesQuery.refetch()}
              respondingInviteId={respondingInvite?.id ?? null}
              respondingAction={respondingInvite?.action ?? null}
              onAccept={(invite) => handleRespondInvite(invite, 'ACCEPTED')}
              onReject={(invite) => handleRespondInvite(invite, 'REJECTED')}
            />
          </div>

          {/* Desktop-only Recent Notifications */}
          <div className="hidden flex-1 lg:flex lg:flex-col">
            <DashboardNotificationsCard
              notifications={notificationPreviews}
              hasUnread={hasUnreadNotifications}
              isLoading={notificationsQuery.isLoading}
              isError={notificationsQuery.isError}
              isMarkingAllRead={markAllReadMutation.isPending}
              onRetry={() => void notificationsQuery.refetch()}
              onMarkAllRead={() => markAllReadMutation.mutate()}
            />
          </div>
        </div>
      </div>

      <CreateGroupDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        isPending={createGroupMutation.isPending}
        onCreate={handleSubmitCreateGroup}
      />
    </div>
  );
}

export default Component;
