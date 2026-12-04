import {
  useAcceptFriendRequest,
  useCancelFriendRequest,
  useRejectFriendRequest,
} from '@/features/friends/hooks/use-friend-mutations';
import type {
  FriendRequest,
  FriendRequestDirection,
} from '@/features/friends/types';
import { FriendRequestRow, type RequestAction } from './friend-request-row';

interface FriendRequestListProps {
  requests: FriendRequest[];
  direction: FriendRequestDirection;
  iconActions?: boolean;
}

/** Rows of pending requests; owns the accept, reject and cancel mutations. */
export function FriendRequestList({
  requests,
  direction,
  iconActions,
}: FriendRequestListProps) {
  const accept = useAcceptFriendRequest();
  const reject = useRejectFriendRequest();
  const cancel = useCancelFriendRequest();

  function getBusyAction(requestId: string): RequestAction | null {
    if (accept.isPending && accept.variables === requestId) return 'accept';
    if (reject.isPending && reject.variables === requestId) return 'reject';
    if (cancel.isPending && cancel.variables === requestId) return 'cancel';
    return null;
  }

  return (
    <ul className="flex flex-col divide-y divide-neutral-20">
      {requests.map((request) => (
        <FriendRequestRow
          key={request.id}
          request={request}
          direction={direction}
          iconActions={iconActions}
          busyAction={getBusyAction(request.id)}
          onAccept={() => accept.mutate(request.id)}
          onReject={() => reject.mutate(request.id)}
          onCancel={() => cancel.mutate(request.id)}
        />
      ))}
    </ul>
  );
}
