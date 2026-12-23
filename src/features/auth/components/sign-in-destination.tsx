import { useEffect, useRef } from 'react';
import { ChevronLeft, LayoutGrid, ShieldCheck } from 'lucide-react';
import { Link, Navigate } from 'react-router';
import { Button } from '@/components/ui/button';
import {
  ADMIN_HOME_PATH,
  USER_HOME_PATH,
} from '@/features/auth/lib/sign-in-destination';
import { useAuthStore } from '@/stores/auth-store';

const destinations = [
  {
    to: USER_HOME_PATH,
    label: 'ورود به‌عنوان کاربر',
    description: 'اکیپ‌ها و حساب کاربری من',
    icon: LayoutGrid,
  },
  {
    to: ADMIN_HOME_PATH,
    label: 'ورود به پنل ادمین',
    description: 'مدیریت اکیپ‌ها و آمار سامانه',
    icon: ShieldCheck,
  },
] as const;

export function Component() {
  const heading = useRef<HTMLHeadingElement>(null);
  const status = useAuthStore((state) => state.status);
  const role = useAuthStore((state) => state.systemRole);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [role, status]);

  if (status !== 'authenticated') return <Navigate to="/login" replace />;
  if (role !== 'ADMIN') return <Navigate to={USER_HOME_PATH} replace />;

  return (
    <section
      aria-labelledby="sign-in-destination-title"
      className="flex min-w-0 flex-col gap-(--auth-gap)"
      dir="rtl"
    >
      <h1
        id="sign-in-destination-title"
        ref={heading}
        tabIndex={-1}
        className="auth-heading text-center font-bold outline-none lg:font-extrabold"
      >
        چطور می‌خواهید وارد شوید؟
      </h1>

      <ul className="grid gap-2.5">
        {destinations.map(({ to, label, description, icon: Icon }) => (
          <li key={to}>
            <Button
              asChild
              variant="outline"
              size="lg"
              radius="lg"
              className="h-auto min-h-18 w-full justify-start gap-3 border-primary-20 px-3 py-3 text-start whitespace-normal text-primary-80 hover:border-primary-40 hover:bg-primary-10/60 sm:px-4"
            >
              <Link to={to} replace>
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-10 text-primary-70 sm:size-10">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-button-md font-bold">{label}</span>
                  <span className="text-caption font-medium text-primary-70">
                    {description}
                  </span>
                </span>
                <ChevronLeft
                  className="size-4 text-primary-60"
                  aria-hidden="true"
                />
              </Link>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
