import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { assistantKeys } from '../api/query-keys';
import {
  addChecklistItems,
  type AddChecklistItemInput,
  createTripSuggestion,
  getTripSuggestionById,
  getTripSuggestions,
} from '../api/trip-suggestions';
import {
  createMockTripSuggestion,
  getMockTripSuggestionById,
  getMockTripSuggestionsPage,
} from '../mock-suggestions';
import type {
  CreateTripSuggestionPayload,
  TripSuggestionStatus,
} from '../types';

// Temporary mock mode while the backend AI provider is unavailable.
// Set to `false` to re-enable live backend trip suggestion endpoints.
const USE_MOCK_TRIP_SUGGESTIONS: boolean = true;

const POLL_INTERVAL_MS = 4_000;

export function isSuggestionInProgress(
  status: TripSuggestionStatus | undefined | null,
): boolean {
  return status === 'PENDING' || status === 'PROCESSING';
}

export function useTripSuggestions(
  groupId: string | null,
  page = 1,
  limit = 6,
) {
  return useQuery({
    queryKey: assistantKeys.suggestions(groupId ?? '', page, limit),
    queryFn: ({ signal }) =>
      USE_MOCK_TRIP_SUGGESTIONS
        ? Promise.resolve(getMockTripSuggestionsPage(page, limit))
        : getTripSuggestions(groupId!, page, limit, signal),
    enabled: groupId !== null,
    placeholderData: keepPreviousData,
  });
}

export function useTripSuggestionDetail(
  groupId: string | null,
  suggestionId: number | string | null,
  { pollWhileActive = false }: { pollWhileActive?: boolean } = {},
) {
  return useQuery({
    queryKey: assistantKeys.suggestionDetail(groupId ?? '', suggestionId ?? ''),
    queryFn: ({ signal }) =>
      USE_MOCK_TRIP_SUGGESTIONS
        ? Promise.resolve(getMockTripSuggestionById(suggestionId!))
        : getTripSuggestionById(groupId!, suggestionId!, signal),
    enabled: groupId !== null && suggestionId !== null,
    staleTime: (query) => {
      const data = query.state.data;
      return data && !isSuggestionInProgress(data.status) ? Infinity : 0;
    },
    refetchInterval: (query) => {
      if (!pollWhileActive || query.state.status === 'error') return false;
      const status = query.state.data?.status;
      if (status === undefined || isSuggestionInProgress(status)) {
        return POLL_INTERVAL_MS;
      }
      return false;
    },
  });
}

export function useCreateTripSuggestion(groupId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTripSuggestionPayload) => {
      if (!groupId) throw new Error('Missing group id');
      return USE_MOCK_TRIP_SUGGESTIONS
        ? createMockTripSuggestion(groupId, payload)
        : createTripSuggestion(groupId, payload);
    },
    onSuccess: () => {
      if (groupId) {
        void queryClient.invalidateQueries({
          queryKey: assistantKeys.suggestionsPrefix(groupId),
        });
        void queryClient.invalidateQueries({
          queryKey: ROOT_QUERY_KEYS.premiumGroup(groupId),
        });
      }
    },
  });
}

export function useAddChecklistItems(groupId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (items: AddChecklistItemInput[]) => {
      if (!groupId || items.length === 0) {
        throw new Error('Missing group id or items');
      }
      await addChecklistItems(groupId, items);
    },
    onSuccess: () => {
      if (groupId) {
        void queryClient.invalidateQueries({
          queryKey: ROOT_QUERY_KEYS.checklistGroup(groupId),
        });
      }
    },
  });
}
