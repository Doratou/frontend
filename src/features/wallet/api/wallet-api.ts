import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { financialMutation } from '@/lib/api/financial-mutation';
import {
  walletOffersSchema,
  walletSummarySchema,
  walletTransactionDtoSchema,
  walletTransactionsListSchema,
  type WalletApiTransactionType,
  type WalletOffersDto,
  type WalletSummaryDto,
  type WalletTransactionDto,
  type WalletTransactionsListDto,
} from './contracts';
import { walletKeys } from './query-keys';

export async function getWalletSummary(
  signal?: AbortSignal,
): Promise<WalletSummaryDto> {
  const response = await apiClient.get<unknown>('/wallet/summary', {
    signal,
  });
  return unwrapEnvelope(response.data, walletSummarySchema);
}

export async function getWalletOffers(
  signal?: AbortSignal,
): Promise<WalletOffersDto> {
  const response = await apiClient.get<unknown>('/wallet/offers', {
    signal,
  });
  return unwrapEnvelope(response.data, walletOffersSchema);
}

export interface PurchaseTokensInput {
  packageId?: string;
  tokenAmount?: number;
  expectedAmountToman?: number;
  idempotencyKey: string;
}

export async function purchaseTokens(
  input: PurchaseTokensInput,
  signal?: AbortSignal,
): Promise<WalletTransactionDto> {
  const body: Record<string, unknown> = {};
  if (input.packageId) {
    body.package_id = input.packageId;
  } else if (typeof input.tokenAmount === 'number') {
    body.token_amount = input.tokenAmount;
  }
  if (typeof input.expectedAmountToman === 'number') {
    body.expected_amount_toman = input.expectedAmountToman;
  }

  const response = await apiClient.post<unknown>('/wallet/purchases', body, {
    signal,
    headers: {
      'Idempotency-Key': input.idempotencyKey,
    },
  });
  return unwrapEnvelope(response.data, walletTransactionDtoSchema);
}

export interface GetWalletTransactionsParams {
  page?: number;
  limit?: number;
  type?: WalletApiTransactionType;
}

export async function getWalletTransactions(
  params: GetWalletTransactionsParams = {},
  signal?: AbortSignal,
): Promise<WalletTransactionsListDto> {
  const query: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 10,
  };
  if (params.type) {
    query.type = params.type;
  }

  const response = await apiClient.get<unknown>('/wallet/transactions', {
    params: query,
    signal,
  });
  return unwrapEnvelope(response.data, walletTransactionsListSchema);
}

export function useWalletSummaryQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: walletKeys.summary(),
    queryFn: ({ signal }) => getWalletSummary(signal),
    enabled: options?.enabled ?? true,
  });
}

export function useWalletOffersQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: walletKeys.offers(),
    queryFn: ({ signal }) => getWalletOffers(signal),
    enabled: options?.enabled ?? true,
  });
}

export function useWalletTransactionsInfiniteQuery(options: {
  type?: WalletApiTransactionType;
  limit?: number;
  enabled?: boolean;
}) {
  const limit = options.limit ?? 10;
  return useInfiniteQuery({
    queryKey: walletKeys.transactionsList(options.type),
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      getWalletTransactions(
        {
          page: pageParam,
          limit,
          type: options.type,
        },
        signal,
      ),
    getNextPageParam: (lastPage) => {
      const { page, limit: pageLimit, total } = lastPage.pagination;
      return page * pageLimit < total ? page + 1 : undefined;
    },
    enabled: options.enabled ?? true,
  });
}

export function usePurchaseTokensMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    ...financialMutation((input: PurchaseTokensInput) => purchaseTokens(input)),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: walletKeys.summary() }),
        queryClient.invalidateQueries({ queryKey: walletKeys.transactions() }),
      ]);
    },
  });
}
