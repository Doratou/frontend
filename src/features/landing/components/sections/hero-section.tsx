import { Link } from 'react-router';
import phonePolls from '@/assets/landing/screens/poll.webp';
import { Button } from '@/components/ui/button';
import { sectionIds } from '@/features/landing/data/navigation';
import { useLandingCta } from '@/features/landing/hooks/use-landing-cta';
import { PhoneStage } from '../phone-stage/phone-stage';
import { FloatingShape } from '../shared/float-shape';
import { Reveal } from '../shared/reveal';
import { SectionCurve } from '../shared/section-curve';
import { Eyebrow } from '../shared/section-heading';
import { SectionLink } from '../shared/section-link';

export function HeroSection() {
  const { startHref } = useLandingCta();

  return (
    <section className="relative bg-primary-10 pt-24 pb-16 sm:pb-20 lg:pt-32 lg:pb-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <FloatingShape
          className="absolute -start-24 top-40 size-72 rounded-full bg-primary-20/50 blur-2xl"
          distance={26}
          duration={11}
          delay={0}
        />
        <FloatingShape
          className="absolute -end-20 bottom-24 size-64 rounded-full bg-secondary-20/50 blur-2xl"
          distance={22}
          duration={13}
          delay={1.8}
        />
      </div>
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-5 sm:px-8 md:grid-cols-2 lg:gap-8">
        <div className="max-w-xl">
          <Reveal>
            <Eyebrow lines="start">وب‌اپ رایگان؛ بدون نصب</Eyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="mt-4 bg-linear-to-l from-primary-80 via-secondary-80 to-primary-80 bg-clip-text text-heading-1 text-primary-80 supports-[background-clip:text]:text-transparent lg:text-display-2 forced-colors:bg-none forced-colors:text-[CanvasText]">
              دوراتو با ما بزن!
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-4 text-heading-mobile-3 text-secondary-80 lg:text-heading-4">
              دورهمی، سفر و برنامه‌های دوستانه؛ بدون دردسر
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <p className="mt-4 text-paragraph-md text-neutral-70">
              برای هر برنامه یک اکیپ بساز، دوستانت را دعوت کن و تمام نیازهای
              گروهی را یک‌جا مدیریت کن؛ سریع، رایگان و تحت وب.
            </p>
          </Reveal>
          <Reveal
            delay={0.32}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <Button asChild size="lg" radius="lg">
              <Link to={startHref}>شروع رایگان</Link>
            </Button>
            <Button asChild variant="outline" size="lg" radius="lg">
              <SectionLink sectionId={sectionIds.how}>
                چطور کار می‌کند؟
              </SectionLink>
            </Button>
          </Reveal>
        </div>

        <Reveal delay={0.2} y={32}>
          <PhoneStage
            src={phonePolls}
            alt="نمایش رأی دادن، بررسی دنگ و قرعه‌کشی در دوراتو"
            tone="light"
            eager
          />
        </Reveal>
      </div>
      <SectionCurve tone="lavender" />
    </section>
  );
}
