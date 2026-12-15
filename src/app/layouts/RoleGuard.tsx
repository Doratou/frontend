import { useEffect, useRef, type ReactNode } from 'react';
import { Navigate } from 'react-router';
import { toast } from '@/components/custom/toast';
import { useNotificationsRealtime } from '@/features/notifications/hooks/use-notifications-realtime';
import { useAuthStore } from '@/stores/auth-store';

interface RoleGuardProps {
  children: ReactNode;
}

export function RoleGuard({ children }: Readonly<RoleGuardProps>) {
  const hasShownRedirectToast = useRef(false);
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );
  const accessToken = useAuthStore(
    (state) => state.tokens?.accessToken ?? null,
  );

  useNotificationsRealtime({
    accessToken,
    enabled: isAuthenticated && Boolean(accessToken),
  });

  useEffect(() => {
    if (isAuthenticated || hasShownRedirectToast.current) return;

    hasShownRedirectToast.current = true;
    toast.error('ابتدا باید وارد شوید.');
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
