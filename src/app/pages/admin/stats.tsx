import { useSearchParams } from 'react-router';
import { AdminStatsView } from '@/features/admin-stats/components/AdminStatsView';

export function Component() {
  const [searchParams] = useSearchParams();
  return (
    <AdminStatsView showLoadingPreview={searchParams.get('loading') === '1'} />
  );
}
