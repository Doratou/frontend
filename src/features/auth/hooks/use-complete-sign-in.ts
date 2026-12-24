import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { toast } from '@/components/custom/toast';
import { getPostSignInPath } from '@/features/auth/lib/sign-in-destination';
import { useAuthStore } from '@/stores/auth-store';
import type { AuthTokens, SessionUser } from '@/features/auth/types';

export const SIGN_IN_REDIRECT_DELAY_MS = 1500;

export function showSignInSuccessToast() {
  toast.success('ورود با موفقیت انجام شد', {
    duration: SIGN_IN_REDIRECT_DELAY_MS,
  });
}

export function useCompleteSignIn() {
  const navigate = useNavigate();
  return useCallback(
    (
      user: SessionUser,
      tokens?: AuthTokens,
      redirectTo = getPostSignInPath(user.systemRole),
    ) => {
      const state = useAuthStore.getState();
      if (tokens) {
        state.setSession(user, tokens);
      } else if (state.user !== user || state.status !== 'authenticated') {
        state.setUser(user);
      }
      void navigate(redirectTo, { replace: true });
    },
    [navigate],
  );
}
