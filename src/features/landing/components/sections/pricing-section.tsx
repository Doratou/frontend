import { Check, Crown, Minus, UsersRound } from 'lucide-react';
import premiumArt from '@/assets/landing/plan-premium.webp';
import standardArt from '@/assets/landing/plan-standard.webp';
import { sectionIds } from '@/features/landing/data/navigation';
import { planRows, plans } from '@/features/landing/data/pricing';
import type { Plan } from '@/features/landing/data/types';
import { cn } from '@/lib/utils';
import { FloatingShape } from '../shared/float-shape';
import { Reveal } from '../shared/reveal';
import { SectionCurve } from '../shared/section-curve';
import { SectionHeading } from '../shared/section-heading';

function PlanCard({ plan }: { plan: Plan }) {
  const premium = plan.id === 'premium';
  const BadgeIcon = premium ? Crown : UsersRound;

  return (
    <article
      className={cn(
        '@container h-full overflow-hidden rounded-3xl border-2 bg-white shadow-[0_12px_28px_-16px] shadow-primary-60/40 motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1',
        premium
          ? 'border-accent-40 text-accent-80'
          : 'border-primary-30 text-primary-80',
      )}
    >
      <header
        className={cn(
          'relative isolate flex min-h-[46cqw] flex-col items-start justify-center gap-[2cqw] py-[5cqw] ps-[5cqw] pe-[43cqw] pb-[8cqw]',
          premium ? 'bg-accent-10' : 'bg-secondary-10',
        )}
      >
        <img
          src={premium ? premiumArt : standardArt}
          loading="lazy"
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover object-left"
        />
        <h3 className="flex items-center gap-[2cqw] text-[clamp(0.875rem,4.5cqw,1.25rem)] font-extrabold">
          <span className="grid size-[9cqw] place-items-center rounded-full bg-white/90">
            <BadgeIcon
              className={cn(
                'size-[58%]',
                premium ? 'text-accent-60' : 'text-primary-70',
              )}
              aria-hidden="true"
            />
          </span>
          {plan.name}
        </h3>
        <p
          className={cn(
            'leading-tight font-black',
            premium ? 'text-[7cqw] text-accent-70' : 'text-[9cqw]',
          )}
        >
          {plan.price}
        </p>
        {plan.caption && (
          <p className="text-[clamp(0.6875rem,3.1cqw,0.875rem)] leading-normal font-medium text-balance">
            {plan.caption}
          </p>
        )}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 22"
          preserveAspectRatio="none"
          className="absolute inset-x-0 -bottom-px h-[5.5cqw] w-full fill-white"
        >
          <path d="M0 8 Q104 25 213 12 T400 10 V22 H0Z" />
        </svg>
      </header>

      <ul className="divide-y divide-primary-20/80 px-[5.5cqw] pb-[2cqw]">
        {planRows.map(({ icon: Icon, label, ...values }) => {
          const value = values[plan.id];
          return (
            <li
              key={label}
              className="flex min-h-[max(2.625rem,11.5cqw)] items-center justify-between gap-2 py-2 text-[clamp(0.8125rem,3.7cqw,1rem)] leading-normal"
            >
              <span className="flex items-center gap-[3cqw] font-medium text-neutral-70">
                <Icon
                  className="size-[1.3em] shrink-0 text-primary-70/75"
                  aria-hidden="true"
                />
                {label}
              </span>
              {typeof value === 'string' ? (
                <span className="font-extrabold">{value}</span>
              ) : value ? (
                <>
                  <Check
                    className={cn(
                      'size-[1.35em]',
                      premium ? 'text-accent-60' : 'text-secondary-70',
                    )}
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                  <span className="sr-only">دارد</span>
                </>
              ) : (
                <>
                  <Minus
                    className="size-[1.35em] text-neutral-60"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                  <span className="sr-only">ندارد</span>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </article>
  );
}

export function PricingSection() {
  return (
    <section
      id={sectionIds.plans}
      className="relative scroll-mt-16 bg-primary-10 pt-14 pb-16 lg:scroll-mt-20 lg:pt-28 lg:pb-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <FloatingShape
          className="absolute start-[5%] top-16 size-2.5 rounded-full bg-secondary-50 sm:start-[12%] sm:size-3 lg:top-40"
          distance={10}
        />
        <FloatingShape
          className="absolute end-[5%] top-20 size-2.5 rounded-full bg-accent-40 sm:end-[10%] sm:size-3 lg:top-52"
          delay={1.1}
          distance={10}
        />
        <FloatingShape
          className="absolute -end-12 bottom-32 size-28 rounded-full bg-primary-20/70 lg:-end-16 lg:size-40"
          delay={2}
        />
        <FloatingShape
          className="absolute -start-16 top-64 size-32 rounded-full border border-primary-30/60 lg:-start-20 lg:size-44"
          delay={0.7}
        />
      </div>

      <div className="relative mx-auto max-w-4xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            title="اکیپ عادی یا پرمیوم؟"
            subtitle="ابزارهای اصلی همیشه رایگان‌اند. هر وقت خواستید، اکیپ‌تان را پرمیوم کنید."
          />
        </Reveal>
        <div className="mx-auto mt-10 grid max-w-md gap-6 md:max-w-none md:grid-cols-2">
          {plans.map((plan, index) => (
            <Reveal key={plan.id} delay={index * 0.12} className="h-full">
              <PlanCard plan={plan} />
            </Reveal>
          ))}
        </div>
      </div>
      <SectionCurve tone="lavender" />
    </section>
  );
}
