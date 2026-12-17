import { useCallback, useMemo, useSyncExternalStore } from 'react';

export function useMediaQuery(query: string, serverDefault = false) {
  const mediaQueryList = useMemo(
    () => (typeof window !== 'undefined' ? window.matchMedia(query) : null),
    [query],
  );

  const subscribe = useCallback(
    (listener: () => void) => {
      if (!mediaQueryList) return () => {};
      mediaQueryList.addEventListener('change', listener);
      return () => mediaQueryList.removeEventListener('change', listener);
    },
    [mediaQueryList],
  );

  const getSnapshot = useCallback(
    () => mediaQueryList?.matches ?? serverDefault,
    [mediaQueryList, serverDefault],
  );

  const getServerSnapshot = useCallback(() => serverDefault, [serverDefault]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
