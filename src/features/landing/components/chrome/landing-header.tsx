import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { Menu, X } from 'lucide-react';
import doratoMark from '@/assets/auth/dorato-mark.png';
import { Button } from '@/components/ui/button';
import { navLinks } from '@/features/landing/data/navigation';
import { useActiveSection } from '@/features/landing/hooks/use-active-section';
import { useLandingCta } from '@/features/landing/hooks/use-landing-cta';
import { scrollToTop } from '@/features/landing/lib/scroll';
import { cn } from '@/lib/utils';
import { SectionLink } from '../shared/section-link';

const MOBILE_MENU_ID = 'landing-mobile-menu';
const NAV_SECTION_IDS = navLinks.map((link) => link.id);

export function LandingHeader({
  minimal = false,
  actions,
}: {
  minimal?: boolean;
  actions?: ReactNode;
}) {
  const { pathname } = useLocation();
  const isLanding = pathname === '/' && !minimal;
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const activeId = useActiveSection(isLanding ? NAV_SECTION_IDS : []);
  const { isAuthenticated, startHref, loginHref } = useLandingCta();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 8;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !headerRef.current?.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none',
        minimal || scrolled || menuOpen
          ? 'bg-white/90 shadow-[0_1px_0_0] shadow-primary-20 backdrop-blur-md'
          : 'bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8 lg:h-20">
        <Link
          to="/"
          aria-label={isLanding ? 'دوراتو، بالای صفحه' : 'دوراتو، صفحه اصلی'}
          className="flex items-center gap-2 no-underline outline-offset-4"
          onClick={(event) => {
            if (!isLanding) return;
            event.preventDefault();
            scrollToTop();
          }}
        >
          <img
            src={doratoMark}
            alt=""
            width="44"
            height="44"
            className="size-9 lg:size-11"
          />
          <span className="text-heading-4 font-extrabold text-primary-70 lg:text-heading-3">
            دوراتو
          </span>
        </Link>

        {!minimal && (
          <nav
            aria-label="بخش‌های صفحه"
            className="hidden items-center gap-8 lg:flex"
          >
            {navLinks.map((link) => (
              <SectionLink
                key={link.id}
                sectionId={link.id}
                aria-current={activeId === link.id ? 'location' : undefined}
                className={cn(
                  'py-2 text-paragraph-md no-underline transition-colors motion-reduce:transition-none',
                  activeId === link.id
                    ? 'font-bold text-secondary-80'
                    : 'text-primary-80 hover:text-secondary-80',
                )}
              >
                {link.label}
              </SectionLink>
            ))}
          </nav>
        )}

        {minimal ? (
          actions ? (
            <div className="flex items-center gap-2">{actions}</div>
          ) : null
        ) : (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              asChild
              variant="outline"
              size="md"
              radius="lg"
              className="min-h-11 px-3 sm:px-4"
            >
              <Link to={loginHref}>
                {isAuthenticated ? 'ورود به برنامه' : 'ورود'}
              </Link>
            </Button>
            {!isAuthenticated && (
              <Button
                asChild
                size="md"
                radius="lg"
                className="min-h-11 px-3 sm:px-4"
              >
                <Link to={startHref}>شروع رایگان</Link>
              </Button>
            )}
            <Button
              ref={menuButtonRef}
              variant="ghost"
              size="icon"
              radius="full"
              className="size-11 text-primary-80 lg:hidden"
              aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'}
              aria-expanded={menuOpen}
              aria-controls={MOBILE_MENU_ID}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <X aria-hidden="true" />
              ) : (
                <Menu aria-hidden="true" />
              )}
            </Button>
          </div>
        )}
      </div>

      {!minimal && !reducedMotion && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 origin-right bg-linear-to-l from-secondary-60 to-primary-60"
          style={{ scaleX: progress }}
        />
      )}

      {!minimal && (
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id={MOBILE_MENU_ID}
              aria-label="بخش‌های صفحه"
              className="border-t border-primary-20 bg-white/95 px-5 pb-5 backdrop-blur-md lg:hidden"
              initial={reducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <ul className="flex flex-col">
                {navLinks.map((link) => (
                  <li
                    key={link.id}
                    className="border-b border-primary-10 last:border-b-0"
                  >
                    <SectionLink
                      sectionId={link.id}
                      onClick={() => setMenuOpen(false)}
                      className="block py-3 text-paragraph-md font-medium text-primary-80 no-underline"
                    >
                      {link.label}
                    </SectionLink>
                  </li>
                ))}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      )}
    </header>
  );
}
