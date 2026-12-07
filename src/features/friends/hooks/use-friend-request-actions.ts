import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import type { RequestAction } from '@/features/friends/components/friend-request-row';
import {
  useAcceptFriendRequest,
  useCancelFriendRequest,
  useRejectFriendRequest,
} from './use-friend-mutations';

const CONFIRM_HOLD_MS = 420;
const EXIT_DURATION_MS = 280;

function omitKey<T>(record: Record<string, T>, key: string): Record<string, T> {
  if (!(key in record)) return record;
  const next = { ...record };
  delete next[key];
  return next;
}

export interface FriendRequestActions {
  getBusyAction: (requestId: string) => RequestAction | null;
  getSettledAction: (requestId: string) => RequestAction | null;
  isDismissed: (requestId: string) => boolean;
  accept: (requestId: string) => void;
  reject: (requestId: string) => void;
  cancel: (requestId: string) => void;
}

/**
 * Owns per-request in-flight locks and exit-animation state so rapid clicks
 * across rows (or moving between preview/extra lists) never double-submit.
 */
export function useFriendRequestActions(): FriendRequestActions {
  const reducedMotion = useReducedMotion();
  const refreshDelayMs = reducedMotion ? 0 : CONFIRM_HOLD_MS + EXIT_DURATION_MS;

  const acceptMutation = useAcceptFriendRequest({ refreshDelayMs });
  const rejectMutation = useRejectFriendRequest({ refreshDelayMs });
  const cancelMutation = useCancelFriendRequest({ refreshDelayMs });

  const [pendingMap, setPendingMap] = useState<Record<string, RequestAction>>(
    {},
  );
  const [settledMap, setSettledMap] = useState<Record<string, RequestAction>>(
    {},
  );
  const [dismissedIds, setDismissedIds] = useState<Record<string, true>>({});

  const inFlightRef = useRef(new Set<string>());
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, []);

  function completeAction(requestId: string, action: RequestAction) {
    if (reducedMotion) {
      setDismissedIds((prev) => ({ ...prev, [requestId]: true }));
      return;
    }

    setSettledMap((prev) => ({ ...prev, [requestId]: action }));
    const timerId = window.setTimeout(() => {
      setDismissedIds((prev) => ({ ...prev, [requestId]: true }));
    }, CONFIRM_HOLD_MS);
    timersRef.current.push(timerId);
  }

  function runAction(requestId: string, action: RequestAction) {
    if (
      inFlightRef.current.has(requestId) ||
      requestId in settledMap ||
      requestId in dismissedIds
    ) {
      return;
    }

    inFlightRef.current.add(requestId);
    setPendingMap((prev) => ({ ...prev, [requestId]: action }));

    const mutation =
      action === 'accept'
        ? acceptMutation
        : action === 'reject'
          ? rejectMutation
          : cancelMutation;

    mutation.mutate(requestId, {
      onSuccess: () => completeAction(requestId, action),
      onSettled: () => {
        inFlightRef.current.delete(requestId);
        setPendingMap((prev) => omitKey(prev, requestId));
      },
    });
  }

  return {
    getBusyAction: (requestId) => pendingMap[requestId] ?? null,
    getSettledAction: (requestId) => settledMap[requestId] ?? null,
    isDismissed: (requestId) => Boolean(dismissedIds[requestId]),
    accept: (requestId) => runAction(requestId, 'accept'),
    reject: (requestId) => runAction(requestId, 'reject'),
    cancel: (requestId) => runAction(requestId, 'cancel'),
  };
}
