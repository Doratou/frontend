import { Outlet } from 'react-router';
import { AuthAccountActions } from '@/features/auth/components/auth-account-actions';
import { LandingFooter } from '@/features/landing/components/chrome/landing-footer';
import { LandingHeader } from '@/features/landing/components/chrome/landing-header';

export function PublicLayout() {
  return (
    <div className="flex min-h-svh flex-col bg-white text-neutral-80">
      <a
        href="#main-content"
        className="sr-only z-50 rounded bg-primary-70 p-3 text-white focus:not-sr-only focus:absolute focus:start-3 focus:top-3"
      >
        رفتن به محتوا
      </a>
      <LandingHeader minimal actions={<AuthAccountActions />} />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-6 pt-28 pb-14 outline-none sm:pt-32 sm:pb-20"
      >
        <Outlet />
      </main>
      <LandingFooter />
    </div>
  );
}
