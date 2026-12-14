import { useGroupSettings } from '@/features/groups/hooks/use-group-settings';
import { PremiumPageView } from '@/features/premium/components/PremiumPageView';
import { useGroupId } from '@/hooks/use-group-id';

// Route modules loaded with `lazy` must export `Component`.
export function Component() {
  const groupId = useGroupId();
  const { data: groupSettings } = useGroupSettings(groupId, Boolean(groupId));

  return (
    <PremiumPageView
      key={groupId}
      groupTitle={groupSettings?.title}
      ownerName={groupSettings?.creator.name}
    />
  );
}
