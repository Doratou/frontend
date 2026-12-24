import { useNavigate } from 'react-router';
import { AdminGroupsView } from '@/features/admin-groups/components/AdminGroupsView';

export function Component() {
  const navigate = useNavigate();
  return (
    <AdminGroupsView
      onEnterGroup={(groupId) => void navigate(`/admin/groups/${groupId}`)}
    />
  );
}
