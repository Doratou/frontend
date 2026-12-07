import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { faqs } from '@/features/landing/data/faqs';
import { sectionIds } from '@/features/landing/data/navigation';
import { cn } from '@/lib/utils';
import { Reveal } from '../shared/reveal';
import { SectionHeading } from '../shared/section-heading';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();
  const reducedMotion = useReducedMotion();

  return (
    <section
      id={sectionIds.faq}
      className="relative scroll-mt-16 bg-white pt-14 pb-16 lg:scroll-mt-20 lg:pt-28 lg:pb-28"
    >
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading eyebrow="سوالات متداول" title="پاسخ سؤال‌های رایج" />
        </Reveal>

        <ul className="mt-10 flex flex-col gap-3">
          {faqs.map((item, index) => {
            const open = openIndex === index;
            const buttonId = `${baseId}-button-${index}`;
            const panelId = `${baseId}-panel-${index}`;
            return (
              <li key={item.question}>
                <Reveal delay={index * 0.05} y={16}>
                  <div
                    className={cn(
                      'overflow-hidden rounded-2xl border transition-colors motion-reduce:transition-none',
                      open
                        ? 'border-primary-40 bg-primary-10'
                        : 'border-primary-20 bg-white hover:border-primary-30',
                    )}
                  >
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setOpenIndex(open ? null : index)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-start text-paragraph-sm font-bold text-primary-80 outline-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-60 lg:text-paragraph-md"
                      >
                        {item.question}
                        <ChevronDown
                          aria-hidden="true"
                          className={cn(
                            'size-5 shrink-0 text-primary-60 transition-transform duration-300 motion-reduce:transition-none',
                            open && 'rotate-180',
                          )}
                        />
                      </button>
                    </h3>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          id={panelId}
                          aria-labelledby={buttonId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: reducedMotion ? 0 : 0.25,
                            ease: 'easeInOut',
                          }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-4">
                            <p className="text-paragraph-sm text-neutral-70">
                              {item.answer}
                            </p>
                            {item.link && (
                              <a
                                href={item.link.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                dir="ltr"
                                className="mt-2 inline-block text-paragraph-sm font-bold text-secondary-80 underline-offset-4 hover:underline"
                              >
                                {item.link.label}
                              </a>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
