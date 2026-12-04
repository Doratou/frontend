import { DongView } from '@/features/dong/components/DongView';
import { useGroupSettings } from '@/features/groups/hooks/use-group-settings';
import { useGroupId } from '@/hooks/use-group-id';

// Exported as `Component` so React Router's `lazy` picks it up.
export function Component() {
  const groupId = useGroupId();
  const { data: group } = useGroupSettings(groupId);
  return <DongView groupName={group?.title} />;
}
