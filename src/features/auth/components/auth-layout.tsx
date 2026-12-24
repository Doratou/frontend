import { useState } from 'react';
import {
  Link,
  useLocation,
  useMatch,
  useMatches,
  useOutlet,
} from 'react-router';
import doratoMark from '@/assets/auth/dorato-mark.png';
import { authViews, type AuthView } from '@/features/auth/config';
import { SIGN_IN_DESTINATION_PATH } from '@/features/auth/lib/sign-in-destination';
import type {
  OtpChallenge,
  RegistrationInput,
  ResetGrant,
} from '@/features/auth/types';
import { useAuthStore } from '@/stores/auth-store';
import { AuthTransition } from './auth-transition';
import './auth.css';

const VALID_AUTH_VIEWS = new Set<string>(authViews.map((v) => v.view));

function resolveAuthView(handle: unknown): AuthView {
  if (typeof handle === 'string' && VALID_AUTH_VIEWS.has(handle)) {
    return handle as AuthView;
  }
  return 'password-login';
}

export function Component() {
  const location = useLocation();
  const view = resolveAuthView(useMatches().at(-1)?.handle);
  const authStatus = useAuthStore((state) => state.status);
  const isDestinationPicker = useMatch(SIGN_IN_DESTINATION_PATH) !== null;
  const isRedirectingAuthenticated =
    view !== 'change-password' &&
    view !== 'setup-avatar' &&
    !isDestinationPicker &&
    authStatus === 'authenticated';
  const isLogin =
    !isDestinationPicker && location.pathname.startsWith('/login');
  const [identifier, setIdentifier] = useState('');
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [registration, setRegistration] = useState<RegistrationInput | null>(
    null,
  );
  const [resetGrant, setResetGrant] = useState<ResetGrant | null>(null);
  const outlet = useOutlet({
    view,
    identifier,
    setIdentifier,
    challenge,
    setChallenge,
    registration,
    setRegistration,
    resetGrant,
    setResetGrant,
  });

  return (
    <div
      className="auth-layout relative isolate flex flex-col items-center bg-background"
      data-redirecting={isRedirectingAuthenticated ? '' : undefined}
    >
      <a
        href="#auth-content"
        className="sr-only z-10 bg-card p-3 focus:not-sr-only focus:absolute"
      >
        رفتن به فرم
      </a>
      <div className="auth-backdrop" aria-hidden="true" />
      <Link
        to="/"
        className="auth-brand flex flex-none items-center no-underline outline-offset-4"
        aria-label="دوراتو، صفحه اصلی"
      >
        <img
          src={doratoMark}
          width="136"
          height="136"
          className="size-(--auth-brand-size)"
          alt=""
        />
        <span className="text-(length:--auth-wordmark-size) leading-[1.35] font-extrabold text-primary-70 md:font-black">
          دوراتو
        </span>
      </Link>
      {isRedirectingAuthenticated ? (
        outlet
      ) : (
        <main
          id="auth-content"
          className={
            view === 'setup-avatar' ? 'auth-card sm:max-w-[30rem]' : 'auth-card'
          }
        >
          <AuthTransition
            transitionKey={isLogin ? '/login' : location.pathname}
            animateHeight={!isLogin}
          >
            {outlet}
          </AuthTransition>
        </main>
      )}
      <div className="auth-mobile-art" aria-hidden="true" />
    </div>
  );
}
