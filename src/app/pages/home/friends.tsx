import { useAuthStore } from '@/features/auth/stores/auth-store';
import { FriendsView } from '@/features/friends/components/friends-view';

// The page reads the session and passes it down, because features must not
// import each other.
// Exported as `Component` so React Router's `lazy` picks it up.
export function Component() {
  const user = useAuthStore((state) => state.user);
  return (
    <FriendsView
      currentUserId={user?.id ?? null}
      friendCode={user?.friendCode ?? null}
    />
  );
}
