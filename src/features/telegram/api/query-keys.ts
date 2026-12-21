import { ROOT_QUERY_KEYS } from '@/lib/query-keys';

export const telegramKeys = {
  all: ROOT_QUERY_KEYS.telegram,
  status: () => [...telegramKeys.all, 'status'] as const,
};
