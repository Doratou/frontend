import {
  ArrowLeft,
  BookHeart,
  Calendar,
  Crown,
  ReceiptText,
  User,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGroupBanner } from '@/features/groups/banner-presets';
import { StatusChip } from '@/features/groups/components/group-settings/GroupSettingsShared';
import { GroupMemberStack } from '@/features/groups/components/MemberAvatar';
import { useGroupCoverPhoto } from '@/features/groups/hooks/use-group-cover-photo';
import type { GroupItem } from '@/features/groups/types';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import {
  getPortalOriginFromEvent,
  type PortalOrigin,
} from '@/stores/group-entry-store';
import { cn } from '@/lib/utils';
import { formatNumber, toPersianDigits } from '@/utils/format';

interface GroupCardProps {
  group: GroupItem;
  onEnterGroup: (group: GroupItem, origin?: PortalOrigin) => void;
  onPayDebts: (group: GroupItem, origin?: PortalOrigin) => void;
  onReviewMemories: (group: GroupItem, origin?: PortalOrigin) => void;
  onCreateSimilar: (group: GroupItem) => void;
  onPrepareEnterGroup?: (group: GroupItem) => void;
}

export function GroupCard({
  group,
  onEnterGroup,
  onPayDebts,
  onReviewMemories,
  onCreateSimilar,
  onPrepareEnterGroup,
}: GroupCardProps) {
  const isArchived = group.status === 'ARCHIVED';
  const isSettling = group.status === 'SETTLING';
  const isPremium = group.plan === 'PREMIUM';

  const { src: photoSrc, onError: onPhotoError } = useGroupCoverPhoto(
    group.photoSrc,
    group.coverAttachmentId,
  );
  const { bannerSrc } = useGroupBanner(group.id);
  const resolvedBannerSrc = group.bannerSrc ?? bannerSrc;
  // Never pass an ephemeral blob: URL across route unmounts because GroupCard
  // revokes its own blob URL on unmount; coverAttachmentId resolves from cache.
  const shareablePhotoSrc =
    photoSrc && !photoSrc.startsWith('blob:') ? photoSrc : group.photoSrc;
  const groupWithResolvedPhoto = {
    ...group,
    bannerSrc: resolvedBannerSrc,
    ...(shareablePhotoSrc && shareablePhotoSrc !== group.photoSrc
      ? { photoSrc: shareablePhotoSrc }
      : {}),
  };

  const { members: fetchedMembers } = useGroupMembersCache(group.id);
  const resolvedMembers =
    group.members.length > 0
      ? group.members
      : fetchedMembers.map((member) => ({
          id: member.userId,
          name: member.name,
          isOwner: member.role.toUpperCase() === 'OWNER',
          avatarAttachmentId: member.avatarAttachmentId ?? null,
          avatarSrc: member.avatarUrl,
        }));

  const creatorMember =
    (group.createdByUserId
      ? fetchedMembers.find((m) => m.userId === group.createdByUserId)
      : undefined) ??
    fetchedMembers.find((m) => m.role.toUpperCase() === 'OWNER');
  const creatorName = creatorMember?.name?.trim() || group.creator.name;

  return (
    <article
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-shadow hover:shadow-md',
        group.status === 'ACTIVE'
          ? 'border-secondary-30'
          : isSettling
            ? 'border-info-20'
            : 'border-primary-20',
      )}
    >
      {/* Top Banner */}
      <div
        className={cn(
          'relative w-full overflow-hidden bg-primary-10 sm:h-36',
          isArchived ? 'h-30' : 'h-28',
        )}
      >
        <img
          src={resolvedBannerSrc}
          alt=""
          draggable={false}
          aria-hidden="true"
          className={cn(
            'size-full object-cover object-center select-none',
            isArchived && 'opacity-75 grayscale-45',
          )}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/5 via-transparent to-transparent"
        />

        {/* Top Badges */}
        <div className="absolute inset-x-2.5 top-2.5 z-10 flex flex-wrap items-start justify-between gap-1.5 sm:inset-x-3 sm:top-3 sm:gap-2">
          <div className="flex flex-col items-start gap-1.5">
            {isArchived ? (
              <span
                title={group.dateRangeLabel}
                className="inline-flex h-6 max-w-full min-w-0 items-center gap-1 rounded-full border border-primary-30/80 bg-white/95 px-2 text-[11px] font-semibold text-primary-80 shadow-xs backdrop-blur-xs sm:h-6.5 sm:gap-1.5 sm:px-2.5 sm:text-caption"
              >
                <Calendar
                  className="size-3 shrink-0 text-primary-60 sm:size-3.5"
                  aria-hidden="true"
                />
                <span className="truncate">{group.dateRangeLabel}</span>
              </span>
            ) : null}

            <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
              {isPremium ? (
                <span className="inline-flex h-6 items-center gap-1 rounded-full bg-[#fff3d6] px-2 text-[11px] font-semibold text-[#996300] sm:h-6.5 sm:gap-1.5 sm:px-2.5 sm:text-caption">
                  <Crown
                    className="size-3 shrink-0 text-[#d0901d] sm:size-3.5"
                    aria-hidden="true"
                  />
                  پریمیوم
                </span>
              ) : (
                <span className="inline-flex h-6 items-center gap-1 rounded-full bg-[#e6faf7] px-2 text-[11px] font-semibold text-[#006b5f] sm:h-6.5 sm:gap-1.5 sm:px-2.5 sm:text-caption">
                  <Users
                    className="size-3 shrink-0 text-[#018576] sm:size-3.5"
                    aria-hidden="true"
                  />
                  گروه عادی
                </span>
              )}

              <StatusChip status={group.status} />
            </div>
          </div>

          {!isArchived ? (
            <span
              title={group.dateRangeLabel}
              className="ms-auto inline-flex h-6 max-w-full min-w-0 items-center gap-1 rounded-full border border-primary-30/80 bg-white/95 px-2 text-[11px] font-semibold text-primary-80 shadow-xs backdrop-blur-xs sm:h-6.5 sm:gap-1.5 sm:px-2.5 sm:text-caption"
            >
              <Calendar
                className="size-3 shrink-0 text-primary-60 sm:size-3.5"
                aria-hidden="true"
              />
              <span className="truncate">{group.dateRangeLabel}</span>
            </span>
          ) : null}
        </div>
      </div>

      {/* Body */}
      <div className="relative flex flex-1 flex-col gap-2.5 px-3 pt-2.5 pb-3 sm:gap-3 sm:px-4 sm:pt-3 sm:pb-4">
        {/* Header Row: Overlapping Photo on Right + Title/Desc */}
        <div className="flex items-start gap-2.5 sm:gap-3">
          <div className="relative -mt-10 shrink-0 sm:-mt-11 lg:-mt-13">
            <div
              className={cn(
                'grid size-20 place-items-center overflow-hidden rounded-[20px] border-2 bg-white p-1 shadow-sm sm:size-21 lg:size-24',
                isPremium
                  ? 'border-white ring-2 ring-[#d0901d]'
                  : 'border-primary-30',
              )}
            >
              {photoSrc ? (
                <img
                  src={photoSrc}
                  alt={group.title}
                  onError={onPhotoError}
                  draggable={false}
                  className={cn(
                    'size-full rounded-[14px] object-cover',
                    isArchived && 'grayscale-30',
                  )}
                />
              ) : (
                <div className="grid size-full place-items-center rounded-[14px] bg-linear-to-br from-primary-10 to-secondary-10 text-primary-60">
                  <Users className="size-9 stroke-[1.6]" aria-hidden="true" />
                </div>
              )}
            </div>
            {isPremium ? (
              <span className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center rounded-full bg-[#d0901d] px-2.5 py-0.5 text-[11px] leading-4 font-bold whitespace-nowrap text-white shadow-xs ring-2 ring-white">
                Pro
              </span>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
            <h3 className="truncate text-heading-6 text-primary-80">
              {group.title}
            </h3>
            <p className="truncate text-caption text-neutral-60">
              {group.description}
            </p>
          </div>
        </div>

        {/* Members Row */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <div
            dir="ltr"
            className="flex shrink-0 items-center pt-0.5 whitespace-nowrap"
          >
            <GroupMemberStack
              members={resolvedMembers}
              maxVisibleMembers={3}
              onMembersClick={(event) =>
                onEnterGroup(
                  groupWithResolvedPhoto,
                  getPortalOriginFromEvent(event),
                )
              }
            />
          </div>

          {group.status === 'ACTIVE' ? (
            <Button
              type="button"
              tone="secondary"
              size="md"
              radius="sm"
              onPointerEnter={() => onPrepareEnterGroup?.(group)}
              onFocus={() => onPrepareEnterGroup?.(group)}
              onClick={(event) =>
                onEnterGroup(
                  groupWithResolvedPhoto,
                  getPortalOriginFromEvent(event),
                )
              }
              endIcon={<ArrowLeft className="size-4" aria-hidden="true" />}
              className="h-9.5 shrink-0 justify-center rounded-lg! bg-secondary-70 px-4 text-button-sm font-bold hover:bg-secondary-80"
            >
              ورود به اکیپ
            </Button>
          ) : null}
        </div>

        {/* Settlement Info Box (only for SETTLING) */}
        {isSettling && group.settlement && (
          <div className="flex items-center gap-3 rounded-2xl border border-info-20 bg-info-10/60 px-3.5 py-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-info-20/70 text-info-50">
              <Wallet className="size-5" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-caption font-bold text-info-50">
                مانده‌ی سهم شما:{' '}
                {formatNumber(group.settlement.remainingAmountToman)} تومان
              </p>
              <p className="text-caption text-neutral-70">
                {toPersianDigits(group.settlement.settledCount)} از{' '}
                {toPersianDigits(group.settlement.totalCount)} نفر تسویه
                کرده‌اند
              </p>
              <p className="text-caption text-neutral-60">
                پس از تسویهٔ همه، اکیپ آرشیو می‌شود
              </p>
            </div>
          </div>
        )}

        {/* Action Button(s) */}
        {group.status !== 'ACTIVE' && (
          <div className="mt-auto pt-0.5 sm:pt-1">
            {group.status === 'SETTLING' && (
              <Button
                type="button"
                size="md"
                radius="lg"
                onPointerEnter={() => onPrepareEnterGroup?.(group)}
                onFocus={() => onPrepareEnterGroup?.(group)}
                onClick={(event) =>
                  onPayDebts(
                    groupWithResolvedPhoto,
                    getPortalOriginFromEvent(event),
                  )
                }
                startIcon={
                  <ReceiptText className="size-4" aria-hidden="true" />
                }
                className="h-9.5 w-full justify-center bg-info-50 text-button-sm text-white hover:bg-info-60 active:bg-info-60 sm:h-10"
              >
                پرداخت دنگ‌ها
              </Button>
            )}

            {group.status === 'ARCHIVED' && (
              <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                <Button
                  type="button"
                  tone="primary"
                  size="md"
                  radius="lg"
                  onPointerEnter={() => onPrepareEnterGroup?.(group)}
                  onFocus={() => onPrepareEnterGroup?.(group)}
                  onClick={(event) =>
                    onReviewMemories(
                      groupWithResolvedPhoto,
                      getPortalOriginFromEvent(event),
                    )
                  }
                  startIcon={
                    <BookHeart className="size-4" aria-hidden="true" />
                  }
                  className="h-9.5 w-full justify-center gap-1.5 px-2 text-button-sm sm:h-10 sm:gap-2 sm:px-3"
                >
                  مرور خاطرات
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  tone="secondary"
                  size="md"
                  radius="lg"
                  onClick={() => onCreateSimilar(group)}
                  startIcon={<UserPlus className="size-4" aria-hidden="true" />}
                  className="h-9.5 w-full justify-center gap-1.5 border-secondary-60 px-2 text-button-sm text-secondary-70 hover:bg-secondary-10 sm:h-10 sm:gap-2 sm:px-3"
                >
                  <span className="sm:hidden">اکیپ مشابه</span>
                  <span className="hidden sm:inline">ساخت اکیپ مشابه</span>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Meta Strip */}
      <footer className="flex items-center justify-center border-t border-neutral-20 bg-primary-10/70 px-3 py-2 text-caption text-primary-70">
        <div className="flex min-w-0 items-center justify-center gap-1.5">
          <User className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="shrink-0 text-neutral-60">ایجاد شده توسط</span>
          <span title={creatorName} className="truncate font-medium">
            {creatorName}
          </span>
        </div>
      </footer>
    </article>
  );
}
