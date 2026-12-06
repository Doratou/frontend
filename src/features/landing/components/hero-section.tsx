import { Link } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { heroImage, sectionIds } from '@/features/landing/config';
import { useLandingCta } from '@/features/landing/hooks/use-landing-cta';
import { FloatingShape } from './float-shape';
import { PhoneStage } from './phone-stage';
import { Reveal } from './reveal';
import { SectionCurve } from './section-curve';
import { Eyebrow } from './section-heading';
import { SectionLink } from './section-link';

export function HeroSection() {
  const { startHref } = useLandingCta();
  const reducedMotion = useReducedMotion();

  return (
    <section className="relative bg-primary-10 pt-28 pb-20 sm:pb-24 lg:pt-36 lg:pb-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <FloatingShape
          className="absolute -start-24 top-40 size-72 rounded-full bg-primary-20/50 blur-2xl"
          distance={26}
          duration={11}
        />
        <FloatingShape
          className="absolute -end-20 bottom-24 size-64 rounded-full bg-secondary-20/50 blur-2xl"
          distance={22}
          duration={13}
        />
      </div>
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-8">
        <div className="max-w-xl">
          <Reveal>
            <Eyebrow lines="start">وب‌اپ رایگان؛ بدون نصب</Eyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <motion.h1
              className="mt-4 bg-linear-to-l from-primary-80 via-secondary-70 to-primary-80 bg-[length:200%_100%] bg-clip-text text-heading-2 text-transparent lg:text-display-2"
              animate={
                reducedMotion
                  ? undefined
                  : { backgroundPosition: ['0% 50%', '200% 50%'] }
              }
              transition={{ duration: 9, ease: 'linear', repeat: Infinity }}
            >
              دوراتو با ما بزن!
            </motion.h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-4 text-heading-mobile-3 text-secondary-70 lg:text-heading-4">
              دورهمی، سفر و برنامه‌های دوستانه؛ بدون دردسر
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <p className="mt-4 text-paragraph-sm text-neutral-70 lg:text-paragraph-md">
              برای هر برنامه یک اکیپ بساز، دوستانت را وارد اکیپ کن و تمام
              نیازهای خود را یک‌جا مدیریت کن. بدون نصب و بدون ثبت‌نام طولانی.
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
            src={heroImage}
            alt="صفحه‌ی نظرسنجی دوراتو روی گوشی"
            tone="light"
            eager
          />
        </Reveal>
      </div>
      <SectionCurve className="text-primary-10" />
    </section>
  );
}
