import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { sectionIds } from '@/features/landing/config';
import { useForceLightTheme } from '@/features/landing/hooks/use-force-light-theme';
import { scrollToSection } from '@/features/landing/lib/scroll';
import { FaqSection } from './faq-section';
import { HeroSection } from './hero-section';
import { HowSection } from './how-section';
import { LandingFooter } from './landing-footer';
import { LandingHeader } from './landing-header';
import { PricingSection } from './pricing-section';
import { ShowcaseSection } from './showcase-section';
import { WhySection } from './why-section';

export function LandingView() {
  useForceLightTheme();
  const { hash } = useLocation();

  // Support direct links such as /#plans.
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() =>
      scrollToSection(decodeURIComponent(hash.slice(1))),
    );
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <div className="overflow-x-clip bg-white text-neutral-80">
      <a
        href="#main-content"
        className="sr-only z-50 rounded bg-primary-70 p-3 text-white focus:not-sr-only focus:absolute focus:start-3 focus:top-3"
      >
        رفتن به محتوا
      </a>
      <LandingHeader />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <HeroSection />
        <div id={sectionIds.features}>
          <WhySection />
          <ShowcaseSection />
        </div>
        <HowSection />
        <PricingSection />
        <FaqSection />
      </main>
      <LandingFooter />
    </div>
  );
}
