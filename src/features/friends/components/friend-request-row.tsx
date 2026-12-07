import { Check, X } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { formatRequestTime } from '@/features/friends/format';
import type {
  FriendRequest,
  FriendRequestDirection,
} from '@/features/friends/types';
import { cn } from '@/lib/utils';
import { FriendAvatar } from './friend-avatar';
import { ACCEPT_BUTTON_CLASS, DANGER_OUTLINE_CLASS } from './friend-styles';

export type RequestAction = 'accept' | 'reject' | 'cancel';

interface FriendRequestRowProps {
  request: FriendRequest;
  direction: FriendRequestDirection;
  /** The action currently running for this request, if any. */
  busyAction: RequestAction | null;
  /** Icon-only accept/reject buttons, used in the mobile layout. */
  iconActions?: boolean;
  onAccept: () => void;
  onReject: () => void;
  onCancel: () => void;
}

export function FriendRequestRow({
  request,
  direction,
  busyAction,
  iconActions = false,
  onAccept,
  onReject,
  onCancel,
}: FriendRequestRowProps) {
  const { name } = request.user;
  const isBusy = busyAction !== null;
  const iconSize = iconActions ? 'w-9 px-0' : 'px-3';

  return (
    <li className="-mx-1.5 flex items-center justify-between gap-2 rounded-lg px-1.5 py-2 transition-colors hover:bg-primary-10/60 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in dark:hover:bg-primary-80/40">
      <div className="flex min-w-0 items-center gap-2.5">
        <FriendAvatar user={request.user} size="lg" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-button-sm text-primary-80">
            <bdi>{name}</bdi>
          </span>
          <span className="text-caption text-neutral-60">
            {formatRequestTime(request.createdAt)}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {direction === 'incoming' ? (
          <>
            <LoadingButton
              type="button"
              size="md"
              radius="md"
              isLoading={busyAction === 'accept'}
              loadingText=""
              disabled={isBusy}
              aria-label={`پذیرفتن درخواست ${name}`}
              onClick={onAccept}
              className={cn('h-7 text-caption', ACCEPT_BUTTON_CLASS, iconSize)}
            >
              {iconActions ? <Check className="size-5" /> : 'تایید'}
            </LoadingButton>
            <LoadingButton
              type="button"
              variant="outline"
              size="md"
              radius="md"
              isLoading={busyAction === 'reject'}
              loadingText=""
              disabled={isBusy}
              aria-label={`رد درخواست ${name}`}
              onClick={onReject}
              className={cn('h-7 text-caption', DANGER_OUTLINE_CLASS, iconSize)}
            >
              {iconActions ? <X className="size-5" /> : 'رد'}
            </LoadingButton>
          </>
        ) : (
          <LoadingButton
            type="button"
            variant="outline"
            size="md"
            radius="md"
            isLoading={busyAction === 'cancel'}
            loadingText=""
            disabled={isBusy}
            aria-label={`لغو درخواست ارسالی به ${name}`}
            onClick={onCancel}
            className={cn('h-7 px-3 text-caption', DANGER_OUTLINE_CLASS)}
          >
            لغو درخواست
          </LoadingButton>
        )}
      </div>
    </li>
  );
}
