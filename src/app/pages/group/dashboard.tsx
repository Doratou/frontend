import { lazy, Suspense, useCallback, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { z } from 'zod';
import dashboardBanner from '@/assets/group/dashboard-header.svg';
import dashboardMobileBanner from '@/assets/group/banner.webp';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth-store';
import { GroupHeader } from '@/features/groups/components/GroupHeader';
import { useGroupBanner } from '@/features/groups/banner-presets';
import { GROUP_HEADER_ASSETS } from '@/features/groups/components/groupHeaderAssets';
import { GroupHeaderMobile } from '@/features/groups/components/GroupHeaderMobile';
import type { SettingsSection } from '@/features/groups/components/GroupSettingsDialog';
import { GROUP_STATUS_LABELS } from '@/features/groups/constants';
import {
  useGroupCoverImage,
  useGroupSettings,
} from '@/features/groups/hooks/use-group-settings';
import { PremiumExpiryBanner } from '@/features/premium/components/PremiumExpiryBanner';
import { EXPIRY_WARNING_DAYS } from '@/features/premium/config';
import { useGroupPlan } from '@/features/premium/hooks/use-group-plan';
import { bytesToMib } from '@/features/premium/utils';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { useMediaQuery } from '@/hooks/use-media-query';
import { getApiErrorMessage } from '@/lib/api/error';
import {
  type GroupEntryPreview,
  useGroupEntryStore,
} from '@/stores/group-entry-store';
import { useSidebarStore } from '@/stores/sidebar-store';
import { GroupDashboardOverview } from './dashboard/group-dashboard-overview';

const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

const entryPreviewLocationSchema = z.object({
  entryPreview: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    plan: z.enum(['NORMAL', 'PREMIUM']),
    status: z.enum(['ACTIVE', 'SETTLING', 'ARCHIVED']),
    memberCount: z.number(),
    photoSrc: z.string().optional(),
    coverAttachmentId: z.string().optional(),
    bannerSrc: z.string().optional(),
    creatorName: z.string().optional(),
    creatorAvatarSrc: z.string().optional(),
    dateRangeLabel: z.string().optional(),
  }),
});

function parseRouteEntryPreview(state: unknown): GroupEntryPreview | null {
  const parsed = entryPreviewLocationSchema.safeParse(state);
  return parsed.success ? parsed.data.entryPreview : null;
}

const loadGroupSettingsDialog = () =>
  import('@/features/groups/components/GroupSettingsDialog').then((m) => ({
    default: m.GroupSettingsDialog,
  }));

const GroupSettingsDialog = lazy(loadGroupSettingsDialog);

export function Component() {
  'use memo';

  const { groupId = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY, true);
  const authUser = useAuthStore((state) => state.user);
  const currentUserId = authUser?.id;
  const currentUserAvatarAttachmentId =
    authUser?.avatarAttachmentId != null
      ? String(authUser.avatarAttachmentId)
      : null;
  const openMobileSidebar = useSidebarStore((state) => state.openMobile);
  const routeEntryPreview = parseRouteEntryPreview(location.state);
  const storeEntryPreview = useGroupEntryStore((state) =>
    state.targetGroup?.id === groupId ? state.targetGroup : null,
  );
  const entryPreview =
    routeEntryPreview?.id === groupId ? routeEntryPreview : storeEntryPreview;
  const {
    data: fetchedGroup,
    isLoading,
    isError,
    error,
    refetch,
  } = useGroupSettings(groupId);
  const { data: groupPlan } = useGroupPlan(groupId, Boolean(groupId));
  const { byMemberId: cachedMembersById } = useGroupMembersCache(groupId);
  const { bannerSrc, mobileBannerSrc, hasSavedBanner } =
    useGroupBanner(groupId);
  const group =
    fetchedGroup ??
    (entryPreview
      ? {
          id: entryPreview.id,
          title: entryPreview.title,
          description: entryPreview.description,
          status:
            entryPreview.status === 'ARCHIVED'
              ? ('CLOSED' as const)
              : entryPreview.status,
          plan: entryPreview.plan,
          coverAttachmentId: entryPreview.coverAttachmentId ?? null,
          groupPhotoSrc: entryPreview.photoSrc,
          creator: {
            name: entryPreview.creatorName ?? 'سازنده اکیپ',
            avatarSrc: entryPreview.creatorAvatarSrc,
          },
          createdDateLabel: entryPreview.dateRangeLabel ?? '',
          members: [],
          memberCount: entryPreview.memberCount,
        }
      : undefined);
  const coverTarget =
    fetchedGroup ||
    group?.coverAttachmentId ||
    group?.groupPhotoSrc ||
    !isLoading
      ? group
      : undefined;
  const coverImage = useGroupCoverImage(coverTarget);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [hasOpenedSettings, setHasOpenedSettings] = useState(false);
  const [settingsSection, setSettingsSection] =
    useState<SettingsSection>('overview');

  const openSettings = (section?: SettingsSection) => {
    if (!isDesktop) {
      void navigate(section ? `settings?section=${section}` : 'settings');
      return;
    }
    const targetSection = section ?? 'overview';
    setSettingsSection(targetSection);
    setHasOpenedSettings(true);
    setIsSettingsOpen(true);
  };

  const handleGroupExit = useCallback(() => {
    void navigate('/home');
  }, [navigate]);

  if (isLoading && !group) {
    return (
      <div
        aria-busy="true"
        aria-label="در حال بارگذاری اطلاعات اکیپ"
        className="h-51 w-full animate-pulse rounded-[20px] border border-neutral-20 bg-neutral-10"
      />
    );
  }

  if (isError && !group) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-[20px] border border-danger-20 bg-danger-10/60 p-6 text-center">
        <p className="text-paragraph-sm text-danger-50">
          {getApiErrorMessage(error, {
            fallback: 'دریافت اطلاعات اکیپ انجام نشد.',
          })}
        </p>
        <Button
          type="button"
          variant="outline"
          tone="secondary"
          size="md"
          onClick={() => void refetch()}
        >
          تلاش مجدد
        </Button>
      </div>
    );
  }

  if (!group) return null;

  const isPremium =
    groupPlan !== undefined
      ? groupPlan.plan === 'PREMIUM'
      : group.plan === 'PREMIUM';

  const resolvedStorage = groupPlan
    ? {
        usedMib: bytesToMib(groupPlan.storageUsedBytes),
        totalMib: bytesToMib(groupPlan.storageLimitBytes),
      }
    : group.storage;

  const showExpiryBanner =
    Boolean(groupPlan) &&
    groupPlan?.plan === 'PREMIUM' &&
    groupPlan?.status === 'ACTIVE' &&
    groupPlan.premiumRemainingDays <= EXPIRY_WARNING_DAYS;

  const effectiveStatus = groupPlan?.status ?? group.status;
  const desktopBanner = hasSavedBanner ? bannerSrc : dashboardBanner;
  const mobileBanner = hasSavedBanner ? mobileBannerSrc : dashboardMobileBanner;

  const headerProps = {
    title: group.title,
    description: group.description,
    status: effectiveStatus,
    statusLabel: GROUP_STATUS_LABELS[effectiveStatus],
    typeLabel: isPremium ? 'پریمیوم' : 'گروه عادی',
    isPremium,
    bannerSrc: isDesktop ? desktopBanner : mobileBanner,
    groupPhotoSrc:
      coverImage.src ??
      entryPreview?.photoSrc ??
      GROUP_HEADER_ASSETS.groupPhotoSample,
    onGroupPhotoError: coverImage.onError,
    members: group.members.map((m) => {
      const cached = cachedMembersById.get(m.memberId);
      const hasOwnerRole = group.members.some(
        (member) => member.role?.toUpperCase() === 'OWNER',
      );
      return {
        id: m.memberId,
        name: m.name,
        isOwner: hasOwnerRole
          ? m.role?.toUpperCase() === 'OWNER'
          : Boolean(group.creator?.name && m.name === group.creator.name),
        avatarAttachmentId:
          m.avatarAttachmentId ??
          cached?.avatarAttachmentId ??
          (m.userId === currentUserId ? currentUserAvatarAttachmentId : null),
        avatarSrc: m.avatarSrc ?? cached?.avatarUrl,
      };
    }),
    maxVisibleMembers: 3,
    storage: resolvedStorage,
    creator: (() => {
      const ownerMember = group.members.find((m) => m.role === 'OWNER');
      const cachedOwner = ownerMember
        ? cachedMembersById.get(ownerMember.memberId)
        : undefined;
      return {
        ...group.creator,
        avatarAttachmentId:
          group.creator.avatarAttachmentId ??
          cachedOwner?.avatarAttachmentId ??
          (ownerMember?.userId === currentUserId
            ? currentUserAvatarAttachmentId
            : null),
        avatarSrc: group.creator.avatarSrc ?? cachedOwner?.avatarUrl,
      };
    })(),
    dateRangeLabel: group.createdDateLabel,
    onSettingsClick: () => openSettings(),
    onPremiumClick: () => void navigate('premium'),
    onMembersClick: () => openSettings('members'),
    onBackClick: () => void navigate('/home'),
    onMenuClick: openMobileSidebar,
  };

  return (
    <>
      <div className="flex w-full shrink-0 flex-col gap-4">
        <div
          className="w-full shrink-0"
          onPointerEnter={() => void loadGroupSettingsDialog()}
        >
          {isDesktop ? (
            <GroupHeader {...headerProps} />
          ) : (
            <GroupHeaderMobile {...headerProps} />
          )}
        </div>

        {showExpiryBanner && groupPlan && (
          <PremiumExpiryBanner
            remainingDays={groupPlan.premiumRemainingDays}
            canManage={groupPlan.canManage}
            onRenewClick={() => void navigate('premium?renew=1')}
          />
        )}

        <GroupDashboardOverview
          key={groupId}
          groupId={groupId}
          groupName={group.title}
          viewerUserId={currentUserId ?? ''}
          isActive={effectiveStatus === 'ACTIVE'}
        />
      </div>

      {hasOpenedSettings && (
        <Suspense fallback={null}>
          <GroupSettingsDialog
            groupId={groupId}
            currentUserId={currentUserId}
            currentUserAvatarAttachmentId={currentUserAvatarAttachmentId}
            open={isSettingsOpen}
            onOpenChange={setIsSettingsOpen}
            section={settingsSection}
            onSectionChange={setSettingsSection}
            coverImage={coverImage}
            onGroupExit={handleGroupExit}
          />
        </Suspense>
      )}
    </>
  );
}
