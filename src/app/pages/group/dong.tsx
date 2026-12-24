import { useSearchParams } from 'react-router';
import { DongView } from '@/features/dong/components/DongView';
import type { DongWorkspaceEntry } from '@/features/dong/hooks/use-dong-workspace';
import { useGroupSettings } from '@/features/groups/hooks/use-group-settings';
import { useGroupId } from '@/hooks/use-group-id';

// Exported as `Component` so React Router's `lazy` picks it up.
export function Component() {
  const groupId = useGroupId();
  const { data: group } = useGroupSettings(groupId);
  const [search] = useSearchParams();
  return (
    <DongView
      key={`${groupId}:${search.toString()}`}
      groupName={group?.title}
      entry={getWorkspaceEntry(search)}
    />
  );
}

function getWorkspaceEntry(
  search: URLSearchParams,
): DongWorkspaceEntry | undefined {
  switch (search.get('tab')) {
    case 'expenses':
      return {
        tab: 'expenses',
        registerExpense: search.get('action') === 'create',
      };
    case 'receipts':
      return {
        tab: 'receipts',
        receivedFilter: search.get('status') === 'pending' ? 'pending' : 'all',
      };
    default:
      return undefined;
  }
}
