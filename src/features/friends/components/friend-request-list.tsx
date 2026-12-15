import { AnimatePresence } from 'motion/react';
import type { FriendRequestActions } from '@/features/friends/hooks/use-friend-request-actions';
import type {
  FriendRequest,
  FriendRequestDirection,
} from '@/features/friends/types';
import { FriendRequestRow } from './friend-request-row';

interface FriendRequestListProps {
  requests: FriendRequest[];
  direction: FriendRequestDirection;
  actions: FriendRequestActions;
  iconActions?: boolean;
}

/** Rows of pending requests rendered with animated enter/exit transitions. */
export function FriendRequestList({
  requests,
  direction,
  actions,
  iconActions,
}: FriendRequestListProps) {
  const visibleRequests = requests.filter((r) => !actions.isDismissed(r.id));

  return (
    <ul className="flex flex-col divide-y divide-neutral-20">
      <AnimatePresence initial={false}>
        {visibleRequests.map((request, index) => (
          <FriendRequestRow
            key={request.id}
            request={request}
            direction={direction}
            index={index}
            iconActions={iconActions}
            busyAction={actions.getBusyAction(request.id)}
            settledAction={actions.getSettledAction(request.id)}
            onAccept={() => actions.accept(request.id)}
            onReject={() => actions.reject(request.id)}
            onCancel={() => actions.cancel(request.id)}
          />
        ))}
      </AnimatePresence>
    </ul>
  );
}
