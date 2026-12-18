import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import {
  Archive,
  ArrowRight,
  ChevronLeft,
  Info,
  Link as LinkIcon,
  LogOut,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import type { SettingsSection } from '@/features/groups/components/GroupSettingsDialog';
import { GroupSettingsContext } from '@/features/groups/components/group-settings/group-settings-context';
import {
  GroupAvatar,
  StatusChip,
} from '@/features/groups/components/group-settings/GroupSettingsShared';
import { OverviewSection } from '@/features/groups/components/group-settings/OverviewSection';
import {
  useGroupCoverImage,
  useGroupSettings,
} from '@/features/groups/hooks/use-group-settings';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { getApiErrorMessage } from '@/lib/api/error';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { formatNumber } from '@/utils/format';

const MembersSection = lazy(() =>
  import('@/features/groups/components/group-settings/MembersSection').then(
    (m) => ({
      default: m.MembersSection,
    }),
  ),
);
const InviteLinkSection = lazy(() =>
  import('@/features/groups/components/group-settings/InviteLinkSection').then(
    (m) => ({
      default: m.InviteLinkSection,
    }),
  ),
);
const DangerZoneSection = lazy(() =>
  import('@/features/groups/components/group-settings/DangerZoneSection').then(
    (m) => ({
      default: m.DangerZoneSection,
    }),
  ),
);
const InviteMemberDialog = lazy(() =>
  import('@/features/groups/components/InviteMemberDialog').then((m) => ({
    default: m.InviteMemberDialog,
  })),
);

function parseSection(raw: string | null): SettingsSection | null {
  if (
    raw === 'overview' ||
    raw === 'members' ||
    raw === 'link' ||
    raw === 'archive'
  ) {
    return raw;
  }
  return null;
}

function SectionFallback() {
  return (
    <div className="flex items-center justify-center py-12">
      <Spinner className="size-6 text-secondary-70" />
    </div>
  );
}

export function Component() {
  const { groupId = '' } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSection = parseSection(searchParams.get('section'));

  const authUser = useAuthStore((state) => state.user);
  const currentUserId = authUser?.id;
  const currentUserAvatarAttachmentId =
    authUser?.avatarAttachmentId != null
      ? String(authUser.avatarAttachmentId)
      : null;

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [hasOpenedInvite, setHasOpenedInvite] = useState(false);

  const openInvite = useCallback(() => {
    setHasOpenedInvite(true);
    setIsInviteOpen(true);
  }, []);

  const {
    data: rawGroup,
    isLoading,
    isError,
    error,
    refetch,
  } = useGroupSettings(groupId, Boolean(groupId));
  const { byMemberId: cachedMembersById } = useGroupMembersCache(groupId);

  const group = useMemo(() => {
    if (!rawGroup) return rawGroup;
    return {
      ...rawGroup,
      members: rawGroup.members.map((member) => {
        const cached = cachedMembersById.get(member.memberId);
        const avatarAttachmentId =
          member.avatarAttachmentId ??
          cached?.avatarAttachmentId ??
          (member.userId === currentUserId
            ? currentUserAvatarAttachmentId
            : null);
        const avatarSrc = member.avatarSrc ?? cached?.avatarUrl;
        if (
          avatarAttachmentId === member.avatarAttachmentId &&
          avatarSrc === member.avatarSrc
        ) {
          return member;
        }
        return { ...member, avatarAttachmentId, avatarSrc };
      }),
    };
  }, [
    rawGroup,
    cachedMembersById,
    currentUserId,
    currentUserAvatarAttachmentId,
  ]);

  const coverImage = useGroupCoverImage(group);

  const isOwner = useMemo(
    () =>
      Boolean(
        currentUserId &&
        group?.members.some(
          (member) =>
            member.userId === currentUserId && member.role === 'OWNER',
        ),
      ),
    [currentUserId, group?.members],
  );

  const setActiveSection = useCallback(
    (next: SettingsSection | null) => {
      const nextParams = new URLSearchParams(searchParams);
      if (next) {
        nextParams.set('section', next);
      } else {
        nextParams.delete('section');
      }
      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams],
  );

  const handleBack = useCallback(() => {
    if (activeSection !== null) {
      setActiveSection(null);
      return;
    }
    void navigate(`/group/${groupId}`);
  }, [activeSection, groupId, navigate, setActiveSection]);

  const handleGroupExit = useCallback(() => {
    void navigate('/home');
  }, [navigate]);

  const contextValue = useMemo(
    () =>
      group
        ? {
            group,
            isOwner,
            cover: coverImage,
            openInvite,
            close: () => setActiveSection(null),
            exitGroup: handleGroupExit,
          }
        : null,
    [group, isOwner, coverImage, openInvite, setActiveSection, handleGroupExit],
  );

  const sectionTitle = useMemo(() => {
    switch (activeSection) {
      case 'overview':
        return 'اطلاعات اکیپ';
      case 'members':
        return 'اعضای اکیپ';
      case 'link':
        return 'لینک و رمز دعوت';
      case 'archive':
        return isOwner ? 'وضعیت اکیپ' : 'خروج از اکیپ';
      default:
        return 'تنظیمات اکیپ';
    }
  }, [activeSection, isOwner]);

  const menuItems = useMemo(
    () => [
      {
        id: 'overview' as const,
        label: 'اطلاعات اکیپ',
        description: 'نام، توضیحات، تصویر و مشخصات اکیپ',
        icon: Info,
        badge: null as string | null,
        danger: false,
      },
      {
        id: 'members' as const,
        label: 'اعضا',
        description: 'مشاهده و مدیریت اعضای اکیپ',
        icon: Users,
        badge: group ? `${formatNumber(group.members.length)} نفر` : null,
        danger: false,
      },
      {
        id: 'link' as const,
        label: 'لینک و رمز',
        description: 'لینک دعوت، رمز و تاریخ انقضا',
        icon: LinkIcon,
        badge: null as string | null,
        danger: false,
      },
      {
        id: 'archive' as const,
        label: isOwner ? 'وضعیت' : 'خروج از اکیپ',
        description: isOwner ? 'بستن، بازگشایی یا حذف اکیپ' : 'ترک این اکیپ',
        icon: isOwner ? Archive : LogOut,
        badge: null as string | null,
        danger: !isOwner,
      },
    ],
    [group, isOwner],
  );

  return (
    <div
      dir="rtl"
      className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-3 pt-3 pb-6 sm:px-4 sm:pt-4"
    >
      {/* Top Bar */}
      <header className="sticky top-2 z-20 flex items-center gap-2.5 rounded-2xl border border-neutral-20/80 bg-white/95 px-3 py-2.5 shadow-[0_2px_10px_rgba(0,0,0,0.04)] backdrop-blur-sm">
        <button
          type="button"
          onClick={handleBack}
          aria-label="بازگشت"
          className="flex size-9 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl text-primary-80 transition-colors hover:bg-secondary-10/60 active:scale-95"
        >
          <ArrowRight aria-hidden="true" className="size-5" />
        </button>
        <h1 className="min-w-0 flex-1 truncate text-base font-bold text-primary-80">
          {sectionTitle}
        </h1>
      </header>

      {isLoading ? (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-[20px] border border-neutral-20 bg-white p-6">
          <Spinner className="size-7 text-secondary-70" />
          <p className="text-paragraph-sm text-neutral-60">
            در حال دریافت اطلاعات اکیپ…
          </p>
        </div>
      ) : isError || !group || !contextValue ? (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-[20px] border border-danger-20 bg-white p-6 text-center">
          <p className="text-heading-6 font-bold text-primary-80">
            خطا در دریافت تنظیمات اکیپ
          </p>
          <p className="text-paragraph-sm text-danger-50">
            {getApiErrorMessage(error, {
              fallback: 'اطلاعات اکیپ در دسترس نیست.',
            })}
          </p>
          <Button
            type="button"
            variant="outline"
            tone="secondary"
            size="md"
            radius="lg"
            onClick={() => void refetch()}
            className="mt-1 px-4"
          >
            تلاش مجدد
          </Button>
        </div>
      ) : activeSection === null ? (
        <>
          {/* Group Summary Card */}
          <section
            aria-label="خلاصه اکیپ"
            className="flex items-center gap-3 rounded-[20px] border border-secondary-20/80 bg-white p-3.5 shadow-[0_2px_12px_rgba(0,115,103,0.05)]"
          >
            <GroupAvatar
              title={group.title}
              src={coverImage.src}
              onError={coverImage.onError}
              className="size-13 shrink-0 rounded-2xl text-lg"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2
                  dir="auto"
                  className="min-w-0 flex-1 truncate text-sm font-bold text-primary-80"
                >
                  {group.title}
                </h2>
                <StatusChip status={group.status} />
              </div>
              <p className="mt-0.5 truncate text-caption text-neutral-60">
                {group.description || 'بدون توضیحات'}
              </p>
            </div>
          </section>

          {/* Sectioned Settings Menu */}
          <nav
            aria-label="بخش‌های تنظیمات اکیپ"
            className="divide-y divide-neutral-20/80 overflow-hidden rounded-[20px] border border-primary-20/80 bg-white shadow-[0_2px_12px_rgba(58,53,135,0.05)]"
          >
            {menuItems.map((item) => {
              const ItemIcon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={cn(
                    'flex w-full cursor-pointer touch-manipulation items-center justify-between gap-3 px-4 py-3.5 text-start transition-colors',
                    item.danger
                      ? 'hover:bg-danger-10/60 active:bg-danger-10'
                      : 'hover:bg-secondary-10/40 active:bg-secondary-10/70',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <ItemIcon
                      aria-hidden="true"
                      className={cn(
                        'size-5 shrink-0',
                        item.danger ? 'text-danger-50' : 'text-secondary-70',
                      )}
                    />
                    <div className="min-w-0">
                      <span
                        className={cn(
                          'block truncate text-sm font-bold',
                          item.danger ? 'text-danger-50' : 'text-primary-80',
                        )}
                      >
                        {item.label}
                      </span>
                      <span className="block truncate text-caption text-neutral-60">
                        {item.description}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {item.badge && (
                      <span className="rounded-full bg-secondary-10 px-2.5 py-0.5 text-[11px] font-semibold text-secondary-80">
                        {item.badge}
                      </span>
                    )}
                    <ChevronLeft
                      aria-hidden="true"
                      className={cn(
                        'size-4 shrink-0',
                        item.danger ? 'text-danger-40' : 'text-neutral-50',
                      )}
                    />
                  </div>
                </button>
              );
            })}
          </nav>
        </>
      ) : (
        <GroupSettingsContext.Provider value={contextValue}>
          <div className="rounded-[20px] border border-neutral-20/90 bg-white p-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] sm:p-5">
            {activeSection === 'overview' && <OverviewSection />}
            {activeSection === 'members' && (
              <Suspense fallback={<SectionFallback />}>
                <MembersSection />
              </Suspense>
            )}
            {activeSection === 'link' && (
              <Suspense fallback={<SectionFallback />}>
                <InviteLinkSection />
              </Suspense>
            )}
            {activeSection === 'archive' && (
              <Suspense fallback={<SectionFallback />}>
                <DangerZoneSection />
              </Suspense>
            )}
          </div>
        </GroupSettingsContext.Provider>
      )}

      {isOwner && group && hasOpenedInvite && (
        <Suspense fallback={null}>
          <InviteMemberDialog
            groupId={group.id}
            existingMembers={group.members}
            open={isInviteOpen}
            onOpenChange={(nextOpen) => {
              if (!nextOpen) setIsInviteOpen(false);
            }}
            onBack={() => setIsInviteOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default Component;
