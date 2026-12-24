import { Navigate, useParams } from 'react-router';
import '@/features/auth/components/auth.css';
import { JoinGroupView } from '@/features/groups/components/invite-join/JoinGroupView';

export function Component() {
  const { token } = useParams<{ token: string }>();

  if (!token) {
    return <Navigate to="/home/groups" replace />;
  }

  return <JoinGroupView token={token} />;
}
