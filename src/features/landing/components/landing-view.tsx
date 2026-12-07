import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { sectionIds } from '@/features/landing/data/navigation';
import { scrollToSection } from '@/features/landing/lib/scroll';
import { LandingFooter } from './chrome/landing-footer';
import { LandingHeader } from './chrome/landing-header';
import { FaqSection } from './sections/faq-section';
import { HeroSection } from './sections/hero-section';
import { HowSection } from './sections/how-section';
import { PricingSection } from './sections/pricing-section';
import { ShowcaseSection } from './sections/showcase-section';
import { WhySection } from './sections/why-section';

export function LandingView() {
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
        <div id={sectionIds.features} className="scroll-mt-16 lg:scroll-mt-20">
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
