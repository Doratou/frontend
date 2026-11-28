import type { KeyboardEvent, MouseEvent } from 'react';
import {
  ArrowLeft,
  BookHeart,
  Calendar,
  Leaf,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGroupMembers } from '@/features/groups/api/get-group-members';
import { GroupMemberStack } from '@/features/groups/components/MemberAvatar';
import { useGroupCoverPhoto } from '@/features/groups/hooks/use-group-cover-photo';
import type { GroupItem } from '@/features/groups/types';
import { cn } from '@/lib/utils';
import { formatNumber, toPersianDigits } from '@/utils/format';

const ACTIVE_MONOGRAM_TONES = [
  'bg-linear-to-br from-secondary-70 to-secondary-80 text-secondary-20',
  'bg-linear-to-br from-primary-60 to-primary-80 text-primary-20',
  'bg-linear-to-br from-primary-70 to-primary-80 text-accent-30',
] as const;

function getActiveMonogramTone(groupId: string): string {
  let hash = 0;
  for (const char of groupId) hash += char.codePointAt(0) ?? 0;
  return (
    ACTIVE_MONOGRAM_TONES[hash % ACTIVE_MONOGRAM_TONES.length] ??
    ACTIVE_MONOGRAM_TONES[0]
  );
}

function HorizontalBarcode() {
  const bars = [
    { x: 0, w: 2.5 },
    { x: 4, w: 1.5 },
    { x: 7, w: 2 },
    { x: 11, w: 3.5 },
    { x: 16, w: 1.5 },
    { x: 19, w: 2.5 },
    { x: 23, w: 1.5 },
    { x: 26, w: 3 },
    { x: 31, w: 1.5 },
    { x: 34, w: 2 },
    { x: 38, w: 3 },
    { x: 43, w: 1.5 },
    { x: 46, w: 3.5 },
    { x: 51, w: 2 },
    { x: 55, w: 1.5 },
    { x: 58, w: 2.5 },
  ];

  return (
    <svg
      viewBox="0 0 62 22"
      aria-hidden="true"
      className="h-5.5 w-15 shrink-0 text-primary-80/85 select-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {bars.map((bar) => (
        <rect
          key={bar.x}
          x={bar.x}
          y="1"
          width={bar.w}
          height="20"
          rx="0.5"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

interface RightMediaPanelProps {
  title: string;
  titleInitial: string;
  photoSrc?: string | null;
  onPhotoError: () => void;
  fallbackToneClass: string;
}

function RightMediaPanel({
  title,
  titleInitial,
  photoSrc,
  onPhotoError,
  fallbackToneClass,
}: RightMediaPanelProps) {
  return (
    <div
      className={cn(
        'relative grid w-24 shrink-0 place-items-center overflow-hidden select-none sm:w-26',
        photoSrc ? 'bg-primary-10' : fallbackToneClass,
      )}
    >
      {photoSrc ? (
        <>
          <img
            src={photoSrc}
            alt={title}
            onError={onPhotoError}
            draggable={false}
            className="size-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover/card:scale-105"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 ring-1 ring-black/5 ring-inset"
          />
        </>
      ) : (
        <>
          {/* Subtle decorative corner rings behind monogram */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0 size-full opacity-15"
          >
            <circle
              cx="85"
              cy="15"
              r="38"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle
              cx="15"
              cy="88"
              r="28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          {titleInitial ? (
            <span className="relative text-heading-1 font-extrabold tracking-tight">
              {titleInitial}
            </span>
          ) : (
            <Users className="relative size-8 opacity-85" aria-hidden="true" />
          )}
        </>
      )}
    </div>
  );
}

function PlanBadge({ isPremium }: { isPremium: boolean }) {
  if (isPremium) {
    return (
      <span className="inline-flex h-5.5 shrink-0 items-center gap-1 rounded-full border border-accent-40/55 bg-primary-80 px-2 text-label-md font-bold whitespace-nowrap text-accent-30">
        <Sparkles className="size-3 text-accent-40" aria-hidden="true" />
        پریمیوم
      </span>
    );
  }

  return (
    <span className="inline-flex h-5.5 shrink-0 items-center gap-1 rounded-full border border-neutral-20 bg-neutral-10 px-2 text-label-md font-medium whitespace-nowrap text-neutral-70">
      <Leaf className="size-3 text-secondary-60" aria-hidden="true" />
      عادی
    </span>
  );
}

interface GroupCardProps {
  group: GroupItem;
  featured?: boolean;
  onEnterGroup: (group: GroupItem) => void;
  onPayDebts: (group: GroupItem) => void;
  onReviewMemories: (group: GroupItem) => void;
  onCreateSimilar: (group: GroupItem) => void;
}

export function GroupCard({
  group,
  featured = false,
  onEnterGroup,
  onPayDebts,
  onReviewMemories,
  onCreateSimilar,
}: GroupCardProps) {
  const isSettling = group.status === 'SETTLING';
  const isArchived = group.status === 'ARCHIVED';
  const isPremium = group.plan === 'PREMIUM';

  const { src: photoSrc, onError: onPhotoError } = useGroupCoverPhoto(
    group.photoSrc,
    group.coverAttachmentId,
  );

  const { data: fetchedMembers } = useGroupMembers(group.id);
  const ownerUserIds = new Set(
    (fetchedMembers ?? [])
      .filter((member) => member.role === 'OWNER')
      .map((member) => member.userId),
  );
  const resolvedMembers =
    group.members.length > 0
      ? group.members.map((member) => ({
          ...member,
          isOwner:
            ownerUserIds.size > 0
              ? ownerUserIds.has(member.id)
              : member.name.trim() === group.creator.name.trim(),
        }))
      : (fetchedMembers ?? []).map((member) => ({
          id: member.userId,
          name: member.name,
          role: member.role,
          isOwner: member.role === 'OWNER',
        }));

  const titleInitial = group.title.trim().charAt(0).toLocaleUpperCase();

  const handleCardClick = (event: MouseEvent<HTMLElement>) => {
    if (
      event.target instanceof Element &&
      event.target.closest('button, a, [role="button"]')
    ) {
      return;
    }
    if (isArchived) {
      onReviewMemories(group);
      return;
    }
    if (isSettling) {
      onPayDebts(group);
      return;
    }
    onEnterGroup(group);
  };

  const handleCardKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (isArchived) {
        onReviewMemories(group);
        return;
      }
      if (isSettling) {
        onPayDebts(group);
        return;
      }
      onEnterGroup(group);
    }
  };

  const settlementProgress =
    isSettling && group.settlement && group.settlement.totalCount > 0
      ? Math.min(
          100,
          Math.round(
            (group.settlement.settledCount / group.settlement.totalCount) * 100,
          ),
        )
      : 0;

  /* ------------------------------------------------------------------ */
  /* 1. ARCHIVED: قاب خاطره (Compact Photo on Right + Memory Actions)   */
  /* ------------------------------------------------------------------ */
  if (isArchived) {
    return (
      <article
        role="link"
        tabIndex={0}
        aria-label={`مرور خاطرات اکیپ ${group.title}`}
        onClick={handleCardClick}
        onKeyDown={handleCardKeyDown}
        className={cn(
          'group/card flex min-h-36 cursor-pointer flex-row overflow-hidden rounded-2xl border bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60',
          isPremium
            ? 'border-accent-40/85 ring-1 ring-accent-30/45 hover:border-accent-50'
            : 'border-neutral-20 hover:border-primary-30',
        )}
      >
        <RightMediaPanel
          title={group.title}
          titleInitial={titleInitial}
          photoSrc={photoSrc}
          onPhotoError={onPhotoError}
          fallbackToneClass="bg-linear-to-br from-primary-70 to-primary-80 text-primary-20"
        />

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 p-3">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate text-heading-6 font-bold text-primary-80">
                {group.title}
              </h3>
              <PlanBadge isPremium={isPremium} />
            </div>
            {group.description && (
              <p className="truncate text-caption text-neutral-60">
                {group.description}
              </p>
            )}
            {group.dateRangeLabel && (
              <span className="mt-0.5 inline-flex items-center gap-1 text-caption text-neutral-50">
                <Calendar className="size-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{group.dateRangeLabel}</span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <GroupMemberStack
                members={resolvedMembers}
                maxVisibleMembers={3}
                avatarSizeClass="size-7"
                overflowSizeClass="size-7 text-label-md"
                onMembersClick={() => onReviewMemories(group)}
              />
              <span className="text-caption font-medium text-neutral-60">
                {toPersianDigits(group.memberCount)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                tone="secondary"
                size="sm"
                radius="full"
                onClick={(event) => {
                  event.stopPropagation();
                  onCreateSimilar(group);
                }}
                startIcon={<UserPlus className="size-3" aria-hidden="true" />}
                className="h-7.5 border-neutral-30 px-2.5 text-caption font-medium text-neutral-70 hover:border-secondary-40 hover:bg-secondary-10 hover:text-secondary-80"
              >
                اکیپ مشابه
              </Button>
              <Button
                type="button"
                tone="primary"
                size="sm"
                radius="full"
                onClick={(event) => {
                  event.stopPropagation();
                  onReviewMemories(group);
                }}
                startIcon={<BookHeart className="size-3" aria-hidden="true" />}
                className="h-7.5 px-2.5 text-caption font-medium"
              >
                خاطرات
              </Button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  /* ------------------------------------------------------------------ */
  /* 2. SETTLING: قبض تسویه (Compact Right Photo + Receipt Body)       */
  /* ------------------------------------------------------------------ */
  if (isSettling) {
    return (
      <article
        role="link"
        tabIndex={0}
        aria-label={`تسویه اکیپ ${group.title}`}
        onClick={handleCardClick}
        onKeyDown={handleCardKeyDown}
        className={cn(
          'group/card flex min-h-36 cursor-pointer flex-row overflow-hidden rounded-2xl border bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-info-50',
          isPremium
            ? 'border-accent-40/85 ring-1 ring-accent-30/45 hover:border-accent-50'
            : 'border-info-20 hover:border-info-40',
        )}
      >
        <RightMediaPanel
          title={group.title}
          titleInitial={titleInitial}
          photoSrc={photoSrc}
          onPhotoError={onPhotoError}
          fallbackToneClass="bg-linear-to-br from-info-50 to-info-60 text-info-10"
        />

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5 p-3">
          {/* Upper Section */}
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate text-heading-6 font-bold text-primary-80">
                {group.title}
              </h3>
              <PlanBadge isPremium={isPremium} />
            </div>

            <p className="truncate text-caption text-neutral-60">
              {group.description || 'در حال تسویه با دنگ‌ها'}
            </p>
          </div>

          {/* Middle Receipt Strip (Sandwiched by Horizontal Dashed Lines) */}
          <div className="flex flex-col gap-1 border-y border-dashed border-neutral-30 py-1">
            <div className="flex items-center justify-between gap-2">
              {group.settlement ? (
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-paragraph-sm font-extrabold text-primary-80">
                    {formatNumber(group.settlement.remainingAmountToman)} تومان
                  </span>
                  <span className="truncate text-label-md font-normal text-neutral-60">
                    {toPersianDigits(group.settlement.settledCount)} از{' '}
                    {toPersianDigits(group.settlement.totalCount)} نفر تسویه
                  </span>
                </div>
              ) : (
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-caption font-semibold text-primary-80">
                    در انتظار تکمیل تسویه
                  </span>
                  <span className="truncate text-label-md font-normal text-neutral-50">
                    {group.dateRangeLabel || 'پس از تسویه آرشیو می‌شود'}
                  </span>
                </div>
              )}

              <HorizontalBarcode />
            </div>

            {group.settlement && group.settlement.totalCount > 0 && (
              <div className="h-1 w-full overflow-hidden rounded-full bg-info-10">
                <div
                  className="h-full rounded-full bg-info-60 transition-all duration-300"
                  style={{ width: `${settlementProgress}%` }}
                />
              </div>
            )}
          </div>

          {/* Bottom Row */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <GroupMemberStack
                members={resolvedMembers}
                maxVisibleMembers={2}
                avatarSizeClass="size-7"
                overflowSizeClass="size-7 text-label-md"
                onMembersClick={() => onPayDebts(group)}
              />
              <span className="text-caption font-medium whitespace-nowrap text-neutral-60">
                {toPersianDigits(group.memberCount)} عضو
              </span>
            </div>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onPayDebts(group);
              }}
              className="inline-flex h-7.5 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-primary-70/35 bg-white px-3 text-caption font-semibold whitespace-nowrap text-primary-80 transition-colors hover:border-info-60 hover:bg-info-60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-info-50 active:scale-95"
            >
              <span>پرداخت دنگ‌ها</span>
              <ArrowLeft
                className="size-3.5 transition-transform duration-200 motion-safe:group-hover/card:-translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </article>
    );
  }

  /* ------------------------------------------------------------------ */
  /* 3. ACTIVE: Compact Split Card (Right Photo/Monogram + Left Info)   */
  /* ------------------------------------------------------------------ */
  return (
    <article
      role="link"
      tabIndex={0}
      aria-label={`ورود به اکیپ ${group.title}`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className={cn(
        'group/card flex min-h-36 cursor-pointer flex-row overflow-hidden rounded-2xl border bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60',
        isPremium
          ? 'border-accent-40/85 ring-1 ring-accent-30/45 hover:border-accent-50'
          : featured
            ? 'border-primary-30'
            : 'border-neutral-20 hover:border-primary-30',
      )}
    >
      <RightMediaPanel
        title={group.title}
        titleInitial={titleInitial}
        photoSrc={photoSrc}
        onPhotoError={onPhotoError}
        fallbackToneClass={getActiveMonogramTone(group.id)}
      />

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 p-3">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-heading-6 font-bold text-primary-80">
              {group.title}
            </h3>
            <PlanBadge isPremium={isPremium} />
          </div>

          {group.description && (
            <p className="truncate text-caption text-neutral-60">
              {group.description}
            </p>
          )}

          {group.dateRangeLabel && (
            <span className="mt-0.5 text-caption text-neutral-50">
              {group.dateRangeLabel}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <GroupMemberStack
              members={resolvedMembers}
              maxVisibleMembers={3}
              avatarSizeClass="size-7"
              overflowSizeClass="size-7 text-label-md"
              onMembersClick={() => onEnterGroup(group)}
            />
            <span className="text-caption font-medium text-neutral-60">
              {toPersianDigits(group.memberCount)} عضو
            </span>
          </div>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onEnterGroup(group);
            }}
            aria-label={`ورود به اکیپ ${group.title}`}
            className="inline-flex h-7.5 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-primary-10/75 px-3 text-caption font-semibold text-primary-70 transition-colors group-hover/card:bg-primary-70 group-hover/card:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60"
          >
            <span>ورود</span>
            <ArrowLeft
              className="size-3.5 transition-transform duration-200 motion-safe:group-hover/card:-translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  );
}
