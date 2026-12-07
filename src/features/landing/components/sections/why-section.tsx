import { whyCards } from '@/features/landing/data/showcase';
import { Reveal } from '../shared/reveal';
import { SectionCurve } from '../shared/section-curve';
import { SectionHeading } from '../shared/section-heading';

export function WhySection() {
  return (
    <section className="relative bg-white pt-14 pb-16 lg:pt-24 lg:pb-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="چرا دوراتو؟"
            title="همه‌ی برنامه‌ی گروهی، یک‌جا و بدون دردسر"
            subtitle="دوراتو برای هر دورهمی یا سفر یک اکیپ موقت می‌سازد؛ هماهنگی و حساب‌وکتاب همه یک‌جا."
          />
        </Reveal>

        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {whyCards.map(({ icon: Icon, title, text }, index) => (
            <li key={title}>
              <Reveal delay={index * 0.1} className="h-full">
                <div className="h-full rounded-3xl border border-primary-30 bg-white p-6 text-center shadow-[0_10px_28px_-14px] shadow-primary-60/40 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_36px_-14px] hover:shadow-primary-60/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-linear-to-br from-secondary-60 to-secondary-70 text-white">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-heading-mobile-4 text-primary-80 lg:text-heading-5">
                    {title}
                  </h3>
                  <p className="mt-2 text-paragraph-sm text-neutral-60">
                    {text}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
      <SectionCurve tone="white" />
    </section>
  );
}
