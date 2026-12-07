import { Check, Users, X } from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { Button } from '@/components/ui/button';
import type { GroupInvitation } from '@/features/groups/types';
import { toPersianDigits } from '@/utils/format';

interface GroupInvitationCardProps {
  invitation: GroupInvitation;
  isBusy?: boolean;
  onAccept: (invitation: GroupInvitation) => void;
  onReject: (invitation: GroupInvitation) => void;
}

export function GroupInvitationCard({
  invitation,
  isBusy = false,
  onAccept,
  onReject,
}: GroupInvitationCardProps) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-accent-30 bg-accent-10/70 p-3.5 transition-shadow hover:shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-accent-30 bg-white text-accent-60">
          {invitation.photoSrc ? (
            <img
              src={invitation.photoSrc}
              alt={invitation.groupName}
              draggable={false}
              className="size-full object-cover"
            />
          ) : (
            <Users className="size-7 stroke-[1.75]" aria-hidden="true" />
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="truncate text-heading-6 text-primary-80">
            {invitation.groupName}
          </h3>

          <div className="flex items-center gap-1.5 text-caption text-primary-70">
            <UserAvatar
              name={invitation.inviterName}
              avatarUrl={invitation.inviterAvatarSrc}
              size="xs"
              className="size-4 bg-accent-20 text-[9px] text-accent-70"
            />
            <span className="truncate">
              <strong className="font-medium">{invitation.inviterName}</strong>{' '}
              شما را دعوت کرده
            </span>
          </div>

          <p className="truncate text-caption text-neutral-60">
            {[
              invitation.memberCount != null
                ? `${toPersianDigits(invitation.memberCount)} عضو`
                : null,
              invitation.startDateLabel ?? null,
              invitation.startDateLabel
                ? invitation.invitedAtLabel
                : `دعوت در ${invitation.invitedAtLabel}`,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:w-24 sm:shrink-0 sm:flex-col sm:gap-1.5">
        <Button
          type="button"
          size="md"
          radius="lg"
          disabled={isBusy}
          onClick={() => onAccept(invitation)}
          endIcon={<Check className="size-3.5" aria-hidden="true" />}
          className="h-8.5 w-full justify-center bg-success-50 text-caption font-medium text-white hover:bg-success-60 active:bg-success-60"
        >
          تایید
        </Button>
        <Button
          type="button"
          variant="outline"
          size="md"
          radius="lg"
          disabled={isBusy}
          onClick={() => onReject(invitation)}
          endIcon={<X className="size-3.5" aria-hidden="true" />}
          className="h-8.5 w-full justify-center border-danger-30 bg-white text-caption font-medium text-danger-50 hover:bg-danger-10 active:bg-danger-10"
        >
          رد
        </Button>
      </div>
    </article>
  );
}
