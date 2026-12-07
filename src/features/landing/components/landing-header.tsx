import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { Menu, X } from 'lucide-react';
import doratoMark from '@/assets/auth/dorato-mark.png';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { navLinks } from '@/features/landing/config';
import { useActiveSection } from '@/features/landing/hooks/use-active-section';
import { useLandingCta } from '@/features/landing/hooks/use-landing-cta';
import { scrollToTop } from '@/features/landing/lib/scroll';
import { SectionLink } from './section-link';

const MOBILE_MENU_ID = 'landing-mobile-menu';

export function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 8);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const activeId = useActiveSection(navLinks.map((link) => link.id));
  const { isAuthenticated, startHref, loginHref } = useLandingCta();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none',
        scrolled || menuOpen
          ? 'bg-white/85 shadow-[0_1px_0_0] shadow-primary-20 backdrop-blur-md'
          : 'bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 lg:h-20">
        <Link
          to="/"
          aria-label="دوراتو، بالای صفحه"
          className="flex items-center gap-2 no-underline outline-offset-4"
          onClick={(event) => {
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

        <nav
          aria-label="بخش‌های صفحه"
          className="hidden items-center gap-8 lg:flex"
        >
          {navLinks.map((link) => (
            <SectionLink
              key={link.id}
              sectionId={link.id}
              aria-current={activeId === link.id ? 'true' : undefined}
              className={cn(
                'text-paragraph-md no-underline transition-colors motion-reduce:transition-none',
                activeId === link.id
                  ? 'font-bold text-secondary-70'
                  : 'text-primary-80 hover:text-secondary-70',
              )}
            >
              {link.label}
            </SectionLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="md" radius="lg">
            <Link to={loginHref}>
              {isAuthenticated ? 'ورود به برنامه' : 'ورود'}
            </Link>
          </Button>
          {!isAuthenticated && (
            <Button
              asChild
              size="md"
              radius="lg"
              className="hidden lg:inline-flex"
            >
              <Link to={startHref}>شروع رایگان</Link>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            radius="full"
            className="text-primary-80 lg:hidden"
            aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={menuOpen}
            aria-controls={MOBILE_MENU_ID}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 origin-right bg-linear-to-l from-secondary-60 to-primary-60"
          style={{ scaleX: progress }}
        />
      )}

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id={MOBILE_MENU_ID}
            aria-label="بخش‌های صفحه"
            className="border-t border-primary-20 px-5 pb-5 lg:hidden"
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
            {!isAuthenticated && (
              <Button asChild size="lg" radius="lg" className="mt-2 w-full">
                <Link to={startHref}>شروع رایگان</Link>
              </Button>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
