import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Bell, ChevronDown, Home, Menu } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { cn } from '@/lib/utils';
import type { HomeHeaderProps } from '../types';
import { HomeHeaderMenuContext } from './home-header-context';

type OpenMenu = 'profile' | 'notifications' | null;

const MENU_MOTION = {
  initial: { opacity: 0, y: -6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -6, scale: 0.98 },
  transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] as const },
};

const REDUCED_MENU_MOTION = {
  initial: { opacity: 1 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0 },
};

export function HomeHeader({
  title = 'خانه',
  icon: PageIcon = Home,
  user,
  hasUnread = false,
  onOpenMobileMenu,
  profileMenu,
  notificationsMenu,
  onNotificationsOpenChange,
  className,
}: HomeHeaderProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const openMenuRef = useRef<OpenMenu>(null);
  const onNotificationsOpenChangeRef = useRef(onNotificationsOpenChange);
  const headerRef = useRef<HTMLElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const notificationsTriggerRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  const profileMenuId = useId();
  const notificationsMenuId = useId();

  const isOpen = openMenu !== null;
  const isProfileOpen = openMenu === 'profile';
  const isNotificationsOpen = openMenu === 'notifications';

  useEffect(() => {
    onNotificationsOpenChangeRef.current = onNotificationsOpenChange;
  }, [onNotificationsOpenChange]);

  const updateOpenMenu = (next: OpenMenu) => {
    openMenuRef.current = next;
    setOpenMenu(next);
    onNotificationsOpenChangeRef.current?.(next === 'notifications');
  };

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        updateOpenMenu(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const trigger =
        openMenuRef.current === 'profile'
          ? profileTriggerRef.current
          : notificationsTriggerRef.current;
      updateOpenMenu(null);
      trigger?.focus();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const contextValue = useMemo(
    () => ({
      closeMenu: () => updateOpenMenu(null),
      profileMenuId,
      notificationsMenuId,
    }),
    [profileMenuId, notificationsMenuId],
  );

  const toggleMenu = (menu: Exclude<OpenMenu, null>) => {
    updateOpenMenu(openMenuRef.current === menu ? null : menu);
  };

  const activeMenuContent = isProfileOpen ? profileMenu : notificationsMenu;

  return (
    <HomeHeaderMenuContext value={contextValue}>
      <header
        ref={headerRef}
        className={cn(
          'relative z-30 mx-2 mt-3 flex w-auto shrink-0 items-center justify-between rounded-2xl border border-primary-60/20 bg-white/95 p-2 shadow-sm backdrop-blur-md md:mx-0 md:mt-0 md:h-14 md:w-full md:border-primary-70 md:bg-primary-10 md:px-2.5 md:py-0 md:shadow-none',
          className,
        )}
      >
        {/* Start side: Mobile menu trigger / Desktop page icon tile + Page title */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              updateOpenMenu(null);
              onOpenMobileMenu?.();
            }}
            aria-label="باز کردن منو"
            className="flex size-10 shrink-0 touch-manipulation items-center justify-center rounded-lg bg-primary-70 text-white transition-[background-color,transform] duration-150 hover:bg-primary-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-70 active:scale-95 md:hidden"
          >
            <Menu
              aria-hidden="true"
              className="size-5 shrink-0"
              strokeWidth={1.8}
            />
          </button>

          <div
            aria-hidden="true"
            className="hidden size-9.5 shrink-0 items-center justify-center rounded-xl bg-primary-70 text-white shadow-[0_2px_3px_0_rgba(0,0,0,0.1)] md:flex"
          >
            <PageIcon className="size-5 shrink-0" strokeWidth={2} />
          </div>

          <h1
            dir="auto"
            className="min-w-0 truncate text-start text-base font-extrabold text-primary-80 md:text-heading-4 md:font-bold"
          >
            {title}
          </h1>
        </div>

        {/* End side: Notifications trigger + Profile trigger */}
        <div className="flex shrink-0 items-center gap-2.5 md:gap-2">
          {notificationsMenu ? (
            <button
              ref={notificationsTriggerRef}
              type="button"
              onClick={() => toggleMenu('notifications')}
              aria-label="اعلان ها"
              aria-expanded={isNotificationsOpen}
              aria-haspopup="true"
              aria-controls={
                isNotificationsOpen ? notificationsMenuId : undefined
              }
              className={cn(
                'relative flex size-10 shrink-0 touch-manipulation items-center justify-center rounded-full border-[1.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:size-9.5 md:rounded-xl',
                isNotificationsOpen
                  ? 'border-primary-70 bg-primary-60 text-white'
                  : 'border-primary-20 bg-primary-10/80 text-primary-80 hover:border-primary-30 hover:bg-primary-20/40 md:bg-primary-10',
              )}
            >
              <Bell
                aria-hidden="true"
                className="size-5 shrink-0 md:size-4.5"
                strokeWidth={2}
              />
              {hasUnread ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute start-2 top-1.75 size-2.5 rounded-full border-[1.5px] bg-danger-40 transition-colors md:start-1.75 md:top-1.5',
                    isNotificationsOpen
                      ? 'border-white md:border-primary-60'
                      : 'border-white md:border-primary-10',
                  )}
                />
              ) : null}
            </button>
          ) : null}

          {profileMenu ? (
            <button
              ref={profileTriggerRef}
              type="button"
              onClick={() => toggleMenu('profile')}
              aria-label="منوی حساب کاربری"
              aria-expanded={isProfileOpen}
              aria-haspopup="true"
              aria-controls={isProfileOpen ? profileMenuId : undefined}
              className={cn(
                'relative flex size-10 shrink-0 touch-manipulation items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:h-9.5 md:w-auto md:gap-1 md:border-[1.5px] md:bg-primary-10 md:py-0.75 md:ps-2 md:pe-0.75',
                isProfileOpen
                  ? 'md:border-primary-60'
                  : 'md:border-primary-20 md:hover:border-primary-30 md:hover:bg-primary-20/40',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'hidden shrink-0 transition-transform duration-200 motion-reduce:transition-none md:inline-flex',
                  isProfileOpen && 'rotate-180',
                )}
              >
                <ChevronDown
                  className="size-4 text-primary-80"
                  strokeWidth={2}
                />
              </span>
              <UserAvatar
                name={user.displayName}
                seed={user.avatarSeed}
                avatarPresetId={user.avatarPresetId}
                avatarUrl={user.avatarUrl}
                fallbackAvatarUrl={user.fallbackAvatarUrl}
                size="sm"
                className={cn(
                  'size-8.5 ring-2 ring-offset-1 ring-offset-white md:size-7.5 md:text-caption md:ring-0 md:ring-offset-0',
                  isProfileOpen ? 'ring-primary-60' : 'ring-primary-30',
                )}
              />
              <span
                aria-hidden="true"
                className="absolute -start-0.5 -bottom-0.5 flex size-4.5 items-center justify-center rounded-full border border-primary-30 bg-white text-primary-80 shadow-2xs md:hidden"
              >
                <ChevronDown
                  className={cn(
                    'size-3 transition-transform duration-200 motion-reduce:transition-none',
                    isProfileOpen && 'rotate-180',
                  )}
                  strokeWidth={2.4}
                />
              </span>
            </button>
          ) : null}
        </div>

        {/* Dropdown Menus */}
        <AnimatePresence>
          {openMenu && activeMenuContent ? (
            <motion.div
              key={openMenu}
              {...(reducedMotion ? REDUCED_MENU_MOTION : MENU_MOTION)}
              className="absolute end-2 top-[calc(100%+6px)] z-40 origin-top-left md:end-2.5"
            >
              {activeMenuContent}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>
    </HomeHeaderMenuContext>
  );
}

export default HomeHeader;
