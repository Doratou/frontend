import { useEffect } from 'react';
import { setAppBadge } from '@/lib/app-badge';

export function useAppBadge(count: number | null | undefined) {
  useEffect(() => {
    setAppBadge(count);
  }, [count]);
}
