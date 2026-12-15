import { useEffect, useRef } from 'react';
import { CanceledError } from 'axios';
import { useMutation } from '@tanstack/react-query';
import { useIsPresent } from 'motion/react';
import { toast } from '@/components/custom/toast';
import { authErrorMessage } from '@/features/auth/api/auth-error';
import { authKeys } from '@/features/auth/api/query-keys';

export function useAuthMutation<TData, TVariables>(
  operation: (input: TVariables, signal: AbortSignal) => Promise<TData>,
) {
  const controller = useRef<AbortController | null>(null);
  const active = useRef(true);
  const present = useIsPresent();
  useEffect(() => {
    active.current = present;
    return () => {
      active.current = false;
      controller.current?.abort();
    };
  }, [present]);

  const mutation = useMutation({
    mutationKey: authKeys.all,
    mutationFn: async (input: TVariables) => {
      const request = controller.current;
      if (!request || request.signal.aborted) throw new CanceledError();
      try {
        const result = await operation(input, request.signal);
        if (request.signal.aborted) throw new CanceledError();
        return result;
      } finally {
        if (controller.current === request) controller.current = null;
      }
    },
    onError: (error) => {
      if (!active.current || controller.current?.signal.aborted) return;
      const message = authErrorMessage(error);
      if (message) toast.error('درخواست انجام نشد', { description: message });
    },
    retry: false,
    gcTime: 0,
  });

  const lock = () => {
    if (!active.current || controller.current) return false;
    // Lock before TanStack schedules the mutation so repeated submits keep its callbacks.
    controller.current = new AbortController();
    return true;
  };

  const mutateAsync: typeof mutation.mutateAsync = (...args) => {
    if (!lock()) return Promise.reject(new CanceledError());
    return mutation.mutateAsync(...args);
  };

  const mutate: typeof mutation.mutate = (...args) => {
    if (!lock()) return;
    mutation.mutate(...args);
  };

  return {
    ...mutation,
    mutateAsync,
    mutate,
    reset: () => {
      if (!controller.current) mutation.reset();
    },
  };
}
