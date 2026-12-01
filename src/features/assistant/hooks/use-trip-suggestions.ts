import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { assistantKeys } from '../api/query-keys';
import {
  createMockTripSuggestion,
  getMockTripSuggestionsPage,
} from '../mock-suggestions';
import type { CreateTripSuggestionPayload } from '../types';

export function useTripSuggestions(
  groupId: string | null,
  page = 1,
  limit = 6,
) {
  return useQuery({
    queryKey: assistantKeys.suggestions(groupId ?? '', page, limit),
    queryFn: () => Promise.resolve(getMockTripSuggestionsPage(page, limit)),
    enabled: groupId !== null,
    placeholderData: keepPreviousData,
  });
}

export function useCreateTripSuggestion(groupId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTripSuggestionPayload) => {
      if (!groupId) throw new Error('Missing group id');
      return createMockTripSuggestion(groupId, payload);
    },
    onSuccess: () => {
      if (groupId) {
        void queryClient.invalidateQueries({
          queryKey: assistantKeys.group(groupId),
        });
      }
    },
  });
}

export function useAddChecklistItems(groupId: string | null) {
  return useMutation({
    mutationFn: async (titles: string[]) => {
      if (!groupId || titles.length === 0) {
        throw new Error('Missing group id or items');
      }
      await new Promise((resolve) => setTimeout(resolve, 400));
    },
  });
}
