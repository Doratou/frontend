import { Check, MailPlus, Users, X } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

export interface DashboardGroupInvitePreview {
  id: string;
  groupName: string;
  inviterName: string;
  photoSrc?: string;
  memberCount?: number;
  invitedAtLabel?: string;
}

export interface DashboardGroupInvitesCardProps {
  invitations: DashboardGroupInvitePreview[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  respondingInviteId?: string | null;
  respondingAction?: 'ACCEPTED' | 'REJECTED' | null;
  compact?: boolean;
  onAccept: (invitation: DashboardGroupInvitePreview) => void;
  onReject: (invitation: DashboardGroupInvitePreview) => void;
}

export function DashboardGroupInvitesCard({
  invitations,
  isLoading = false,
  isError = false,
  onRetry,
  respondingInviteId = null,
  respondingAction = null,
  compact = false,
  onAccept,
  onReject,
}: DashboardGroupInvitesCardProps) {
  return (
    <section
      aria-label="دعوت به اکیپ‌ها"
      className="flex h-full flex-col gap-3 rounded-[20px] border border-primary-20/80 bg-white p-4 shadow-[0_4px_18px_rgba(58,53,135,0.05)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="truncate text-heading-6 font-bold text-primary-80 tabular-nums">
          {invitations.length > 0
            ? `دعوت به اکیپ‌ها (${formatNumber(invitations.length)})`
            : 'دعوت به اکیپ‌ها'}
        </h2>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <Skeleton className="size-10.5 rounded-xl" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-8.5 flex-1 rounded-[10px]" />
            <Skeleton className="h-8.5 w-16 rounded-[10px]" />
          </div>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-2 rounded-xl bg-danger-10/50 p-3"
        >
          <p className="text-caption text-danger-50">
            دریافت دعوت‌های اکیپ انجام نشد.
          </p>
          {onRetry && (
            <Button
              type="button"
              variant="link"
              onClick={onRetry}
              className="h-auto px-0 text-caption font-bold text-danger-50"
            >
              تلاش دوباره
            </Button>
          )}
        </div>
      ) : invitations.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-2xl bg-primary-10/45 px-4 py-7 text-center">
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-full bg-white text-primary-50 shadow-2xs"
          >
            <MailPlus className="size-5" />
          </span>
          <p className="text-paragraph-sm font-semibold text-primary-80">
            دعوت‌نامه جدیدی نداری
          </p>
          <p className="text-caption text-neutral-60">
            هر وقت دوستی تو را به اکیپی دعوت کند اینجا نمایش داده می‌شود.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-neutral-20/75">
          {invitations.map((invite) => {
            const isThisPending = respondingInviteId === invite.id;
            const isAnyPending = respondingInviteId !== null;
            const metaSuffix =
              invite.memberCount && invite.memberCount > 0
                ? ` • ${formatNumber(invite.memberCount)} عضو`
                : invite.invitedAtLabel
                  ? ` • ${invite.invitedAtLabel}`
                  : '';

            return (
              <li
                key={invite.id}
                className={cn(
                  'flex gap-3 py-3 first:pt-0.5 last:pb-0.5',
                  compact
                    ? 'flex-col'
                    : 'flex-col sm:flex-row sm:items-center sm:justify-between',
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  {invite.photoSrc ? (
                    <img
                      src={invite.photoSrc}
                      alt={invite.groupName}
                      draggable={false}
                      className="size-10.5 shrink-0 rounded-xl object-cover ring-1 ring-primary-20/60"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex size-10.5 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-10 to-secondary-10 text-primary-70 ring-1 ring-primary-20/60"
                    >
                      <Users className="size-5" />
                    </span>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-button-sm font-bold text-primary-80">
                      {invite.groupName}
                    </span>
                    <span className="truncate text-[11.5px] text-neutral-60">
                      دعوت شده توسط {invite.inviterName}
                      {metaSuffix}
                    </span>
                  </div>
                </div>

                <div
                  className={cn(
                    'flex shrink-0 items-center gap-2',
                    compact ? 'w-full' : 'w-full sm:w-auto',
                  )}
                >
                  <LoadingButton
                    type="button"
                    size="md"
                    radius="md"
                    isLoading={isThisPending && respondingAction === 'ACCEPTED'}
                    loadingText="در حال ورود…"
                    disabled={isAnyPending}
                    onClick={() => onAccept(invite)}
                    startIcon={<Check className="size-4 stroke-[2.4]" />}
                    className={cn(
                      'h-8.5 justify-center rounded-[10px] bg-primary-60 px-3.5 text-caption font-bold text-white shadow-[0_3px_10px_rgba(86,80,176,0.24)] hover:bg-primary-70',
                      compact ? 'flex-1' : 'flex-1 sm:flex-none',
                    )}
                  >
                    ورود به اکیپ
                  </LoadingButton>

                  <LoadingButton
                    type="button"
                    variant="outline"
                    size="md"
                    radius="md"
                    isLoading={isThisPending && respondingAction === 'REJECTED'}
                    loadingText=""
                    disabled={isAnyPending}
                    aria-label={`رد دعوت اکیپ ${invite.groupName}`}
                    onClick={() => onReject(invite)}
                    startIcon={<X className="size-3.5 stroke-[2.2]" />}
                    className="h-8.5 shrink-0 justify-center rounded-[10px] border-neutral-20 bg-white px-3 text-caption font-semibold text-neutral-70 hover:border-danger-20 hover:bg-danger-10 hover:text-danger-50"
                  >
                    رد
                  </LoadingButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
