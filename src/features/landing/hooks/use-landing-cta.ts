import { useAuthStore } from '@/features/auth/stores/auth-store';

// Signed-in visitors go straight to the app instead of the signup flow.
export function useLandingCta() {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );
  return {
    isAuthenticated,
    startHref: isAuthenticated ? '/home/groups' : '/signup',
    loginHref: isAuthenticated ? '/home/groups' : '/login',
  };
}
