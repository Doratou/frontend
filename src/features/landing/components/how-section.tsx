import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { steps } from '@/features/landing/config';
import { Reveal } from './reveal';
import { SectionCurve } from './section-curve';
import { SectionHeading } from './section-heading';

export function HowSection() {
  const lastIndex = steps.length - 1;
  const reducedMotion = useReducedMotion();
  const draw = (axis: 'scaleX' | 'scaleY', index: number) =>
    reducedMotion
      ? {}
      : {
          initial: { [axis]: 0 },
          whileInView: { [axis]: 1 },
          viewport: { once: true, margin: '-80px' },
          transition: {
            duration: 0.6,
            delay: 0.3 + index * 0.25,
            ease: 'easeOut' as const,
          },
        };

  return (
    <section
      id="how-it-works"
      className="relative bg-white pt-24 pb-24 lg:pt-32 lg:pb-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="چطور کار می‌کند؟"
            title="از ساخت اکیپ تا آرشیو، فقط در پنج قدم"
          />
        </Reveal>

        <Reveal className="mt-12 lg:mt-16">
          <ol className="mx-auto flex max-w-sm flex-col lg:max-w-none lg:flex-row">
            {steps.map(({ icon: Icon, title, text }, index) => {
              const isLast = index === lastIndex;
              return (
                <li
                  key={title}
                  className="relative flex gap-4 pb-8 last:pb-0 lg:flex-1 lg:flex-col lg:items-center lg:gap-3 lg:pb-0 lg:text-center"
                >
                  <>
                    <span
                      className={cn(
                        'relative z-10 grid size-12 shrink-0 place-items-center rounded-full lg:size-[3.25rem]',
                        isLast
                          ? 'bg-primary-70 text-white'
                          : 'bg-secondary-20 text-primary-80',
                      )}
                    >
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <div className="lg:px-3">
                      <h3 className="text-heading-mobile-4 text-primary-80 lg:text-heading-6">
                        {title}
                      </h3>
                      <p className="mt-1 text-paragraph-sm text-neutral-60">
                        {text}
                      </p>
                    </div>
                  </>
                  {!isLast && (
                    <>
                      {/* Vertical connector on mobile, horizontal on desktop. */}
                      <motion.span
                        aria-hidden="true"
                        className="absolute start-6 top-14 bottom-0 w-px origin-top bg-primary-30 lg:hidden"
                        {...draw('scaleY', index)}
                      />
                      <motion.span
                        aria-hidden="true"
                        className="absolute top-6.5 hidden h-px origin-right bg-primary-30 lg:start-[calc(50%+2.25rem)] lg:end-[calc(-50%+2.25rem)] lg:block"
                        {...draw('scaleX', index)}
                      />
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </Reveal>
      </div>
      <SectionCurve className="text-white" />
    </section>
  );
}
