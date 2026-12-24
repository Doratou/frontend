import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { sectionIds } from '@/features/landing/data/navigation';
import { steps } from '@/features/landing/data/showcase';
import { cn } from '@/lib/utils';
import { Reveal } from '../shared/reveal';
import { SectionCurve } from '../shared/section-curve';
import { SectionHeading } from '../shared/section-heading';
import { StepCharacter, travelSeconds, workSeconds } from './step-character';

const connectionSeconds = 0.9;

export function HowSection() {
  const lastIndex = steps.length - 1;
  const reducedMotion = useReducedMotion();
  const [finished, setFinished] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (active === null || reducedMotion || !finished) return;

    const isLast = active === lastIndex;
    const duration = isLast ? 2 : connectionSeconds;
    const timer = window.setTimeout(() => {
      setFinished(false);
      setActive(isLast ? 0 : active + 1);
    }, duration * 1000);
    return () => window.clearTimeout(timer);
  }, [active, finished, lastIndex, reducedMotion]);

  const playing = !reducedMotion && active !== null;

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
          <motion.ol
            viewport={{ amount: 0.25 }}
            onViewportEnter={() => setActive(0)}
            onViewportLeave={() => {
              setFinished(false);
              setActive(null);
            }}
            className="mx-auto flex max-w-sm flex-col motion-safe:ps-20 lg:max-w-none lg:flex-row lg:motion-safe:ps-0 lg:motion-safe:pt-36"
          >
            {steps.map(({ icon: Icon, title, text }, index) => {
              const isLast = index === lastIndex;
              const current = playing && active === index;
              const completed =
                playing && (index < active || (current && finished));
              const transition = {
                duration: current ? connectionSeconds : 0,
                ease: 'easeInOut' as const,
              };

              return (
                <li
                  key={title}
                  className="relative flex gap-4 pb-8 last:pb-0 lg:flex-1 lg:flex-col lg:items-center lg:gap-3 lg:pb-0 lg:text-center"
                >
                  {current && <StepCharacter step={index} />}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'relative z-10 grid size-12 shrink-0 place-items-center rounded-full motion-safe:transition-all motion-safe:duration-300 lg:size-[3.25rem]',
                      (playing ? current : isLast)
                        ? 'bg-primary-70 text-white'
                        : 'bg-secondary-20 text-primary-80',
                      current && 'scale-105',
                    )}
                  >
                    <Icon className="size-6" />
                    {current && (
                      <svg
                        viewBox="0 0 60 60"
                        className="absolute -inset-1 size-[calc(100%+0.5rem)] -rotate-90 text-primary-70"
                      >
                        <motion.circle
                          cx="30"
                          cy="30"
                          r="28.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          onAnimationComplete={() => setFinished(true)}
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{
                            delay: index === 0 ? 0 : travelSeconds,
                            duration: workSeconds,
                            ease: 'linear',
                          }}
                        />
                      </svg>
                    )}
                    {completed && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          duration: 0.32,
                          ease: 'easeOut',
                        }}
                        className="absolute -end-1 -bottom-1 grid size-5 place-items-center rounded-full bg-primary-70 text-white ring-2 ring-white"
                      >
                        <Check className="size-3" strokeWidth={3} />
                      </motion.span>
                    )}
                  </span>
                  <div className="lg:px-3">
                    <h3 className="text-heading-mobile-4 text-primary-80 lg:text-heading-6">
                      {title}
                    </h3>
                    <p className="mt-1 text-paragraph-sm text-neutral-60">
                      {text}
                    </p>
                  </div>
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="absolute start-6 top-14 bottom-0 w-0.5 bg-primary-30 lg:start-[calc(50%+2.25rem)] lg:end-[calc(-50%+2.25rem)] lg:top-6.5 lg:bottom-auto lg:h-0.5 lg:w-auto"
                    >
                      <motion.span
                        initial={false}
                        animate={{ scale: completed ? 1 : 0 }}
                        transition={transition}
                        className="block size-full origin-top rounded-full bg-primary-70 lg:origin-right"
                      />
                    </span>
                  )}
                </li>
              );
            })}
          </motion.ol>
        </Reveal>
      </div>
      <SectionCurve tone="white" />
    </section>
  );
}
