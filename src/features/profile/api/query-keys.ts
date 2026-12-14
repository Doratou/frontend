import { ROOT_QUERY_KEYS } from '@/lib/query-keys';

export const profileKeys = {
  all: ROOT_QUERY_KEYS.profile,
  me: () => [...profileKeys.all, 'me'] as const,
};
