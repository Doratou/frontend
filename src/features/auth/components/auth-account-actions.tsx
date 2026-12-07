import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/custom/loading-button';
import { useLogout } from '@/features/auth/hooks/use-logout';
import { useAuthStore } from '@/stores/auth-store';

export function AuthAccountActions() {
  const user = useAuthStore((state) => state.user);
  const { logout, isLoggingOut } = useLogout();
  if (!user) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild variant="outline" disabled={isLoggingOut}>
        <Link to="/change-password">تغییر رمز عبور</Link>
      </Button>
      <LoadingButton variant="ghost" isLoading={isLoggingOut} onClick={logout}>
        خروج
      </LoadingButton>
    </div>
  );
}
