import { Check, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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
  index?: number;
  /** The action currently running for this request, if any. */
  busyAction: RequestAction | null;
  /** Completed action shown briefly before the row exits the list. */
  settledAction?: RequestAction | null;
  /** Icon-only accept/reject buttons, used in the mobile layout. */
  iconActions?: boolean;
  onAccept: () => void;
  onReject: () => void;
  onCancel: () => void;
}

const EXIT_EASE = [0.22, 1, 0.36, 1] as const;

export function FriendRequestRow({
  request,
  direction,
  index = 0,
  busyAction,
  settledAction = null,
  iconActions = false,
  onAccept,
  onReject,
  onCancel,
}: FriendRequestRowProps) {
  const reducedMotion = useReducedMotion();
  const { name } = request.user;
  const isBusy = busyAction !== null || settledAction !== null;
  const iconSize = iconActions ? 'w-9 px-0' : 'px-3';

  const exitX = settledAction === 'accept' ? -28 : 28;

  return (
    <motion.li
      layout={reducedMotion ? false : 'position'}
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: {
          duration: reducedMotion ? 0 : 0.24,
          delay: reducedMotion ? 0 : Math.min(index, 6) * 0.04,
          ease: EXIT_EASE,
        },
      }}
      exit={
        reducedMotion
          ? { opacity: 0, transition: { duration: 0 } }
          : {
              opacity: 0,
              height: 0,
              x: exitX,
              borderTopWidth: 0,
              transition: {
                height: { duration: 0.26, ease: EXIT_EASE },
                opacity: { duration: 0.2, ease: 'easeOut' },
                x: { duration: 0.24, ease: EXIT_EASE },
              },
            }
      }
      className="min-w-0 overflow-hidden"
    >
      <div
        className={cn(
          'flex min-w-0 items-center justify-between gap-2 rounded-xl px-1.5 py-2.5 transition-colors duration-200 hover:bg-primary-10/60',
          busyAction !== null && 'bg-primary-10/45',
          settledAction === 'accept' && 'bg-success-60/10',
          (settledAction === 'reject' || settledAction === 'cancel') &&
            'bg-danger-10/80',
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <motion.div
            animate={
              settledAction === 'accept' && !reducedMotion
                ? { scale: [1, 1.08, 1] }
                : { scale: 1 }
            }
            transition={{ duration: 0.3, ease: EXIT_EASE }}
            className="shrink-0"
          >
            <FriendAvatar user={request.user} size="lg" />
          </motion.div>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-button-sm text-primary-80">
              <bdi>{name}</bdi>
            </span>
            <span className="truncate text-caption text-neutral-60 tabular-nums">
              {formatRequestTime(request.createdAt)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <AnimatePresence mode="wait" initial={false}>
            {settledAction === 'accept' ? (
              <motion.span
                key="accepted"
                initial={reducedMotion ? false : { opacity: 0, scale: 0.78 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-success-60/15 px-2.5 text-caption font-medium text-success-60"
              >
                <Check className="size-3.5" />
                تایید شد
              </motion.span>
            ) : settledAction === 'reject' || settledAction === 'cancel' ? (
              <motion.span
                key="rejected"
                initial={reducedMotion ? false : { opacity: 0, scale: 0.78 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-danger-10 px-2.5 text-caption font-medium text-danger-50"
              >
                <X className="size-3.5" />
                {settledAction === 'reject' ? 'رد شد' : 'لغو شد'}
              </motion.span>
            ) : direction === 'incoming' ? (
              <motion.div
                key="incoming-actions"
                exit={
                  reducedMotion
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, scale: 0.9, transition: { duration: 0.12 } }
                }
                className="flex items-center gap-1.5"
              >
                <LoadingButton
                  type="button"
                  size="md"
                  radius="md"
                  isLoading={busyAction === 'accept'}
                  loadingText=""
                  disabled={isBusy}
                  aria-label={`پذیرفتن درخواست ${name}`}
                  onClick={onAccept}
                  className={cn(
                    'h-7 text-caption',
                    ACCEPT_BUTTON_CLASS,
                    iconSize,
                  )}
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
                  className={cn(
                    'h-7 text-caption',
                    DANGER_OUTLINE_CLASS,
                    iconSize,
                  )}
                >
                  {iconActions ? <X className="size-5" /> : 'رد'}
                </LoadingButton>
              </motion.div>
            ) : (
              <motion.div
                key="outgoing-actions"
                exit={
                  reducedMotion
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, scale: 0.9, transition: { duration: 0.12 } }
                }
              >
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
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.li>
  );
}
