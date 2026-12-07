import { motion, useReducedMotion } from 'motion/react';
import { sectionIds } from '@/features/landing/data/navigation';
import { steps } from '@/features/landing/data/showcase';
import { cn } from '@/lib/utils';
import { Reveal } from '../shared/reveal';
import { SectionCurve } from '../shared/section-curve';
import { SectionHeading } from '../shared/section-heading';

export function HowSection() {
  const lastIndex = steps.length - 1;
  const reducedMotion = useReducedMotion();
  const draw = (index: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0 },
          whileInView: { opacity: 1 },
          viewport: { once: true, amount: 0 },
          transition: {
            duration: 0.45,
            delay: 0.15 + index * 0.15,
            ease: 'easeOut' as const,
          },
        };

  return (
    <section
      id={sectionIds.how}
      className="relative scroll-mt-16 bg-white pt-14 pb-16 lg:scroll-mt-20 lg:pt-28 lg:pb-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="چطور کار می‌کند؟"
            title="از ساخت اکیپ تا آرشیو، فقط در پنج قدم"
          />
        </Reveal>

        <Reveal className="mt-10 lg:mt-16">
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
                      <motion.span
                        aria-hidden="true"
                        className="absolute start-6 top-14 bottom-0 block w-px bg-primary-30 lg:hidden"
                        {...draw(index)}
                      />
                      <motion.span
                        aria-hidden="true"
                        className="absolute top-6.5 hidden h-px bg-primary-30 lg:start-[calc(50%+2.25rem)] lg:end-[calc(-50%+2.25rem)] lg:block"
                        {...draw(index)}
                      />
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </Reveal>
      </div>
      <SectionCurve tone="white" />
    </section>
  );
}
