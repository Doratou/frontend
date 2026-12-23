import { lazy, Suspense } from 'react';
import { LayoutGrid } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ErrorState } from '@/components/custom/error-state';
import { PageLoading } from '@/components/custom/page-loading';
import { Button } from '@/components/ui/button';
import { AdminGroupPlan } from '@/features/admin-groups/components/AdminGroupPlan';
import { useAdminGroupDetails } from '@/features/admin-groups/hooks/use-admin-groups';
import { AdminGroupSettings } from '@/features/admin-groups/components/AdminGroupSettings';
import { AdminModeBanner } from '@/features/admin-groups/components/AdminModeBanner';
import { useAdminGroupPlan } from '@/features/admin-groups/hooks/use-admin-group-plan';
import type { AdminGroupRecord } from '@/features/admin-groups/types';
import { useGroupBanner } from '@/features/groups/banner-presets';
import { GroupHeader } from '@/features/groups/components/GroupHeader';
import { GroupHeaderMobile } from '@/features/groups/components/GroupHeaderMobile';
import { GROUP_STATUS_LABELS } from '@/features/groups/constants';
import { Sidebar } from '@/features/sidebar/components/Sidebar';
import { SIDEBAR_NAV_ITEMS } from '@/features/sidebar/components/sidebar.config';
import {
  GroupAdminMode,
  GroupAdminModeration,
} from '@/hooks/use-group-admin-mode';
import { useGroupCoverPhoto } from '@/hooks/use-group-cover-photo';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useAuthStore } from '@/stores/auth-store';
import { useSidebarStore } from '@/stores/sidebar-store';

const GROUPS_PATH = '/admin/groups';
const POSITIVE_ID = /^[1-9]\d*$/;
const ADMIN_GROUP_NAV = SIDEBAR_NAV_ITEMS.group.filter(
  (item) => item.id !== 'assistant',
);
const MIB = 1024 * 1024;

const ChecklistView = lazy(() =>
  import('@/features/checklist/components/checklist-view').then(
    ({ ChecklistView }) => ({ default: ChecklistView }),
  ),
);
const DongView = lazy(() =>
  import('@/features/dong/components/DongView').then(({ DongView }) => ({
    default: DongView,
  })),
);
const GalleryView = lazy(() =>
  import('@/features/gallery/components/GalleryView').then(
    ({ GalleryView }) => ({ default: GalleryView }),
  ),
);
const LotteryView = lazy(() =>
  import('@/features/lottery/components/lottery-view').then(
    ({ LotteryView }) => ({ default: LotteryView }),
  ),
);
const PollListView = lazy(() =>
  import('@/features/poll/components/poll-list-view').then(
    ({ PollListView }) => ({ default: PollListView }),
  ),
);

function canMutateAdminGroup(group: AdminGroupRecord) {
  const isPremiumExpired =
    group.plan === 'PREMIUM' &&
    Boolean(group.premiumUntil) &&
    Date.parse(group.premiumUntil!) <= Date.now();
  return group.status === 'ACTIVE' && !isPremiumExpired;
}

function EntryHeader({ group }: { group: AdminGroupRecord }) {
  const navigate = useNavigate();
  const desktop = useMediaQuery('(min-width: 768px)', true);
  const openMobile = useSidebarStore((state) => state.openMobile);
  const { members } = useGroupMembersCache(group.id);
  const plan = useAdminGroupPlan(group.id);
  const { bannerSrc, mobileBannerSrc } = useGroupBanner(group.id);
  const cover = useGroupCoverPhoto(
    group.coverUrl ?? undefined,
    group.coverAttachmentId,
  );
  const status = group.status === 'ARCHIVED' ? 'CLOSED' : group.status;
  const base = `${GROUPS_PATH}/${group.id}`;
  const Header = desktop ? GroupHeader : GroupHeaderMobile;
  return (
    <Header
      title={group.title}
      description={group.description ?? ''}
      status={status}
      statusLabel={GROUP_STATUS_LABELS[status]}
      typeLabel={group.plan === 'PREMIUM' ? 'پریمیوم' : 'گروه عادی'}
      isPremium={group.plan === 'PREMIUM'}
      bannerSrc={desktop ? bannerSrc : mobileBannerSrc}
      groupPhotoSrc={cover.src ?? (desktop ? bannerSrc : mobileBannerSrc)}
      onGroupPhotoError={cover.src ? cover.onError : undefined}
      creator={{
        name: group.ownerName,
        avatarSrc:
          group.ownerAvatarUrl ?? group.ownerAvatarFallbackUrl ?? undefined,
      }}
      dateRangeLabel={group.createdAtLabel}
      members={members.map((member) => ({
        id: member.memberId,
        name: member.name,
        isOwner: member.role === 'OWNER',
        avatarAttachmentId: member.avatarAttachmentId,
        avatarSrc: member.avatarUrl ?? member.fallbackAvatarUrl,
      }))}
      storage={
        plan.data && {
          usedMib: plan.data.storage_used_bytes / MIB,
          totalMib: plan.data.storage_limit_bytes / MIB,
        }
      }
      onSettingsClick={() => void navigate(`${base}/settings`)}
      onMembersClick={() => void navigate(`${base}/settings`)}
      onPremiumClick={() => void navigate(`${base}/premium`)}
      onBackClick={() => void navigate(GROUPS_PATH)}
      onMenuClick={openMobile}
    />
  );
}

function GroupPage({
  group,
  section,
  canMutate,
}: {
  group: AdminGroupRecord;
  section: string;
  canMutate: boolean;
}) {
  switch (section) {
    case 'dashboard':
      return <EntryHeader group={group} />;
    case 'settings':
      return <AdminGroupSettings group={group} canMutate={canMutate} />;
    case 'premium':
      return <AdminGroupPlan groupId={group.id} groupPlan={group.plan} />;
    case 'coins':
      return <DongView groupName={group.title} />;
    case 'checklist':
      return <ChecklistView />;
    case 'poll':
      return <PollListView />;
    case 'lottery':
      return <LotteryView />;
    case 'gallery':
      return <GalleryView />;
    default:
      return (
        <p role="alert" className="p-4">
          این بخش پیدا نشد.
        </p>
      );
  }
}

function AdminGroupEntry({ groupId }: { groupId: string }) {
  const { section = 'dashboard', resourceId } = useParams();
  const details = useAdminGroupDetails(groupId);
  const group = details.data;
  const canMutate = group ? canMutateAdminGroup(group) : false;
  const navigate = useNavigate();
  const openMobile = useSidebarStore((state) => state.openMobile);
  const base = `${GROUPS_PATH}/${groupId}`;
  if (section === 'receipts') return <Navigate to={`${base}/coins`} replace />;
  if (resourceId && (section !== 'gallery' || !POSITIVE_ID.test(resourceId)))
    return <Navigate to={`${base}/${section}`} replace />;
  return (
    <div
      dir="rtl"
      className="dorato-group-world fixed inset-0 flex h-dvh flex-col overflow-hidden bg-linear-to-b from-secondary-10/40 via-white to-white md:p-2"
    >
      <div className="shrink-0 px-3 pt-2 md:px-0 md:pt-0">
        <AdminModeBanner
          groupTitle={group?.title ?? 'اکیپ انتخاب‌شده'}
          onExit={() => void navigate(GROUPS_PATH)}
        />
      </div>
      <div className="flex min-h-0 flex-1 md:gap-2.5 md:pt-2">
        <div className="h-full min-h-0 shrink-0">
          <Sidebar
            page="group"
            navItems={ADMIN_GROUP_NAV.map((item) => ({
              ...item,
              href: item.href ? `${base}/${item.href}` : base,
              end: item.id !== 'gallery',
            }))}
            backHref={GROUPS_PATH}
            backLabel="بازگشت به پنل ادمین"
          />
        </div>
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          {(section === 'settings' || section === 'premium') && (
            <Button
              variant="outline"
              className="m-3 self-start md:hidden"
              onClick={openMobile}
              startIcon={<LayoutGrid className="size-4" />}
            >
              منوی اکیپ
            </Button>
          )}
          <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain xl:p-2.5">
            {details.isError ? (
              <ErrorState
                error={details.error}
                onRetry={() => void details.refetch()}
              />
            ) : !group ? (
              <PageLoading />
            ) : (
              <GroupAdminMode.Provider value>
                <GroupAdminModeration.Provider
                  value={group.canModerateContent && canMutate}
                >
                  <Suspense fallback={<PageLoading />}>
                    <GroupPage
                      key={`${groupId}/${section}`}
                      group={group}
                      section={section}
                      canMutate={canMutate}
                    />
                  </Suspense>
                </GroupAdminModeration.Provider>
              </GroupAdminMode.Provider>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export function Component() {
  const { groupId = '' } = useParams();
  const role = useAuthStore((state) => state.systemRole);
  const status = useAuthStore((state) => state.status);
  if (status !== 'authenticated') return <Navigate to="/login" replace />;
  if (role !== 'ADMIN') return <Navigate to="/home" replace />;
  if (!POSITIVE_ID.test(groupId)) return <Navigate to={GROUPS_PATH} replace />;
  return <AdminGroupEntry groupId={groupId} />;
}
