import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { findUserByFriendCodeQueryOptions } from '@/features/friends/api/find-user-by-friend-code';
import { FRIEND_CODE_LOOKUP_DELAY_MS } from '@/features/friends/config';
import {
  isValidFriendCode,
  normalizeFriendCode,
} from '@/features/friends/utils';

/**
 * Looks up the owner of the friend code being typed. The lookup runs only for a
 * complete, valid code and only after the user pauses typing.
 */
export function useFriendCodeLookup(input: string) {
  const code = normalizeFriendCode(input);
  const [debouncedCode, setDebouncedCode] = useState(code);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedCode(code),
      FRIEND_CODE_LOOKUP_DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [code]);

  const query = useQuery({
    ...findUserByFriendCodeQueryOptions(debouncedCode),
    enabled: isValidFriendCode(debouncedCode),
  });

  const isCodeValid = isValidFriendCode(code);
  // True while the typed code differs from the one being (or already) looked up.
  const isPending = debouncedCode !== code;
  const isCurrent = isCodeValid && !isPending;

  return {
    code,
    isCodeValid,
    isSearching: isCodeValid && (isPending || query.isFetching),
    user: isCurrent ? query.data : undefined,
    error: isCurrent ? query.error : null,
  };
}
