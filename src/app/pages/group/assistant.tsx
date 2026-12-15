import { AssistantView } from '@/features/assistant/components/assistant-view';
import { useGroupId } from '@/hooks/use-group-id';

// Route modules loaded with `lazy` must export `Component`.
export function Component() {
  const groupId = useGroupId();
  return <AssistantView key={groupId} />;
}
